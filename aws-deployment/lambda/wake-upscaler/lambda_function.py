import json
import boto3
import time
import os
import requests
from botocore.exceptions import ClientError

ec2 = boto3.client('ec2', region_name=os.environ['AWS_REGION'])

def lambda_handler(event, context):
    """
    Lambda function to wake up the upscaler spot instance on demand

    Environment variables required:
    - SPOT_INSTANCE_ID: EC2 instance ID
    - AWS_REGION: AWS region
    - HEALTH_CHECK_TIMEOUT: Timeout in seconds (default: 180)
    """

    instance_id = os.environ['SPOT_INSTANCE_ID']
    health_check_timeout = int(os.environ.get('HEALTH_CHECK_TIMEOUT', 180))

    try:
        # Check current instance state
        response = ec2.describe_instances(InstanceIds=[instance_id])

        if not response['Reservations']:
            return {
                'statusCode': 404,
                'body': json.dumps({
                    'error': 'Instance not found',
                    'instance_id': instance_id
                })
            }

        instance = response['Reservations'][0]['Instances'][0]
        current_state = instance['State']['Name']

        print(f"Current instance state: {current_state}")

        # If already running, get IP and check health
        if current_state == 'running':
            print("Instance already running, checking health...")
            private_ip = instance.get('PrivateIpAddress')

            if private_ip:
                upscaler_url = f"http://{private_ip}:8000"

                # Check if upscaler service is ready
                if check_upscaler_health(upscaler_url, timeout=30):
                    return {
                        'statusCode': 200,
                        'body': json.dumps({
                            'status': 'ready',
                            'upscaler_url': upscaler_url,
                            'instance_id': instance_id,
                            'message': 'Upscaler service is ready'
                        })
                    }
                else:
                    return {
                        'statusCode': 503,
                        'body': json.dumps({
                            'status': 'starting',
                            'upscaler_url': upscaler_url,
                            'instance_id': instance_id,
                            'message': 'Instance running but service not yet ready'
                        })
                    }

        # If stopped, start the instance
        if current_state == 'stopped':
            print("Starting instance...")
            ec2.start_instances(InstanceIds=[instance_id])

            # Wait for instance to be running
            print("Waiting for instance to start...")
            start_time = time.time()

            while time.time() - start_time < health_check_timeout:
                time.sleep(10)

                response = ec2.describe_instances(InstanceIds=[instance_id])
                instance = response['Reservations'][0]['Instances'][0]
                state = instance['State']['Name']

                print(f"Current state: {state}")

                if state == 'running':
                    # Wait for status checks
                    print("Instance running, waiting for status checks...")
                    time.sleep(10)

                    # Get IP address
                    private_ip = instance.get('PrivateIpAddress')

                    if not private_ip:
                        print("No IP address yet, waiting...")
                        continue

                    upscaler_url = f"http://{private_ip}:8000"
                    print(f"Checking upscaler health at {upscaler_url}")

                    # Wait for upscaler service to be ready
                    if check_upscaler_health(upscaler_url, timeout=60):
                        return {
                            'statusCode': 200,
                            'body': json.dumps({
                                'status': 'ready',
                                'upscaler_url': upscaler_url,
                                'instance_id': instance_id,
                                'startup_time': int(time.time() - start_time),
                                'message': 'Instance started and upscaler service is ready'
                            })
                        }
                    else:
                        print("Upscaler service not ready yet")

            # Timeout
            return {
                'statusCode': 504,
                'body': json.dumps({
                    'status': 'timeout',
                    'instance_id': instance_id,
                    'message': f'Timeout waiting for upscaler service (>{health_check_timeout}s)'
                })
            }

        # If in other state (pending, stopping, etc.)
        return {
            'statusCode': 202,
            'body': json.dumps({
                'status': current_state,
                'instance_id': instance_id,
                'message': f'Instance in {current_state} state, try again in a moment'
            })
        }

    except ClientError as e:
        print(f"AWS error: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'AWS error',
                'message': str(e)
            })
        }
    except Exception as e:
        print(f"Error: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': 'Internal error',
                'message': str(e)
            })
        }


def check_upscaler_health(url, timeout=30):
    """
    Check if upscaler service is responding to health checks

    Args:
        url: Base URL of upscaler service
        timeout: Timeout in seconds

    Returns:
        bool: True if service is healthy, False otherwise
    """
    start_time = time.time()

    while time.time() - start_time < timeout:
        try:
            response = requests.get(f"{url}/health", timeout=5)

            if response.status_code == 200:
                data = response.json()

                # Check if upscaler is ready
                if data.get('status') == 'healthy' and data.get('upscaler_ready'):
                    print("Upscaler service is healthy")
                    return True

            print(f"Health check returned status {response.status_code}")
        except requests.exceptions.RequestException as e:
            print(f"Health check failed: {e}")

        time.sleep(5)

    return False
