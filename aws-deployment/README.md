# AWS Deployment Guide - HubOfArt AI Upscaler

This guide covers deploying the AI image upscaling service using AWS spot instances with automatic wake/sleep functionality to minimize costs.

## Architecture Overview

```
┌─────────────────┐
│   Next.js App   │
│  (Main Server)  │
└────────┬────────┘
         │
         │ Invokes Lambda
         ▼
┌─────────────────┐      ┌──────────────────┐
│  Lambda Wake    │─────▶│  EC2 Spot g4dn   │
│    Function     │      │  (GPU Instance)  │
└─────────────────┘      └────────┬─────────┘
                                  │
                         ┌────────▼─────────┐
                         │  AI Upscaler     │
                         │  FastAPI Service │
                         │  + Auto-Shutdown │
                         └──────────────────┘
```

## Cost Optimization Strategy

**Without optimization:** g4dn.xlarge on-demand 24/7
- Cost: ~$0.526/hour × 730 hours = **$384/month**

**With spot + auto-shutdown:** Wake on demand, sleep after 5 min idle
- Expected uptime: ~30-50 hours/month
- Cost: ~$0.20/hour (spot) × 40 hours = **$12-16/month**
- **Savings: 96%**

## Prerequisites

1. AWS Account with permissions for:
   - EC2 (launch spot instances)
   - Lambda (create functions)
   - IAM (create roles)
   - API Gateway (create endpoints)

2. AWS CLI installed and configured:
   ```bash
   aws configure
   ```

3. Local development completed:
   - Database migrated with new upload schema
   - User gallery and product creation pages implemented
   - Upload API endpoints created

## Deployment Steps

### Step 1: Launch Spot Instance

1. **Create Security Group**

   ```bash
   aws ec2 create-security-group \
     --group-name upscaler-sg \
     --description "Security group for AI upscaler service"

   # Note the GroupId from output
   SG_ID="sg-xxxxxxxxx"

   # Allow HTTP access from main server (update with your main server IP)
   aws ec2 authorize-security-group-ingress \
     --group-id $SG_ID \
     --protocol tcp \
     --port 8000 \
     --cidr YOUR_MAIN_SERVER_IP/32

   # Allow SSH for management
   aws ec2 authorize-security-group-ingress \
     --group-id $SG_ID \
     --protocol tcp \
     --port 22 \
     --cidr YOUR_IP/32
   ```

2. **Prepare User Data Script**

   Base64 encode the bootstrap script:
   ```bash
   cd aws-deployment/spot-instance
   base64 -w 0 bootstrap.sh > bootstrap.sh.b64
   ```

3. **Launch Spot Instance**

   Create `spot-request.json`:
   ```json
   {
     "ImageId": "ami-0c55b159cbfafe1f0",
     "InstanceType": "g4dn.xlarge",
     "KeyName": "your-key-pair-name",
     "SecurityGroupIds": ["sg-xxxxxxxxx"],
     "UserData": "BASE64_ENCODED_BOOTSTRAP_SCRIPT",
     "BlockDeviceMappings": [
       {
         "DeviceName": "/dev/sda1",
         "Ebs": {
           "VolumeSize": 50,
           "VolumeType": "gp3"
         }
       }
     ],
     "TagSpecifications": [
       {
         "ResourceType": "instance",
         "Tags": [
           {"Key": "Name", "Value": "hubofart-upscaler"},
           {"Key": "Service", "Value": "ai-upscaler"}
         ]
       }
     ]
   }
   ```

   Launch the spot request:
   ```bash
   aws ec2 request-spot-instances \
     --spot-price "0.30" \
     --instance-count 1 \
     --type "persistent" \
     --launch-specification file://spot-request.json

   # Get spot request ID
   SPOT_REQUEST_ID="sir-xxxxxxxx"

   # Wait for fulfillment
   aws ec2 describe-spot-instance-requests \
     --spot-instance-request-ids $SPOT_REQUEST_ID

   # Get instance ID from output
   INSTANCE_ID="i-xxxxxxxxx"
   ```

4. **Verify Installation**

   SSH into the instance:
   ```bash
   ssh ubuntu@<instance-public-ip>

   # Check service status
   sudo systemctl status upscaler
   sudo systemctl status upscaler-autoshutdown

   # Check logs
   sudo tail -f /var/log/upscaler/upscaler.log
   sudo tail -f /var/log/upscaler/autoshutdown.log

   # Test health endpoint
   curl http://localhost:8000/health
   ```

5. **Stop the instance** (will be woken by Lambda when needed):
   ```bash
   aws ec2 stop-instances --instance-ids $INSTANCE_ID
   ```

### Step 2: Deploy Lambda Wake Function

1. **Create IAM Role**

   Create `lambda-trust-policy.json`:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": {
           "Service": "lambda.amazonaws.com"
         },
         "Action": "sts:AssumeRole"
       }
     ]
   }
   ```

   Create `lambda-policy.json`:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "ec2:DescribeInstances",
           "ec2:StartInstances",
           "ec2:StopInstances"
         ],
         "Resource": "*"
       },
       {
         "Effect": "Allow",
         "Action": [
           "logs:CreateLogGroup",
           "logs:CreateLogStream",
           "logs:PutLogEvents"
         ],
         "Resource": "arn:aws:logs:*:*:*"
       }
     ]
   }
   ```

   Create the role:
   ```bash
   aws iam create-role \
     --role-name upscaler-wake-lambda-role \
     --assume-role-policy-document file://lambda-trust-policy.json

   aws iam put-role-policy \
     --role-name upscaler-wake-lambda-role \
     --policy-name upscaler-wake-policy \
     --policy-document file://lambda-policy.json

   # Note the role ARN
   ROLE_ARN="arn:aws:iam::ACCOUNT_ID:role/upscaler-wake-lambda-role"
   ```

2. **Package Lambda Function**

   ```bash
   cd lambda/wake-upscaler

   # Create deployment package
   pip install -r requirements.txt -t package/
   cp lambda_function.py package/
   cd package
   zip -r ../wake-upscaler.zip .
   cd ..
   ```

3. **Deploy Lambda Function**

   ```bash
   aws lambda create-function \
     --function-name wake-upscaler \
     --runtime python3.11 \
     --role $ROLE_ARN \
     --handler lambda_function.lambda_handler \
     --zip-file fileb://wake-upscaler.zip \
     --timeout 300 \
     --memory-size 256 \
     --environment Variables="{SPOT_INSTANCE_ID=$INSTANCE_ID,AWS_REGION=us-east-1,HEALTH_CHECK_TIMEOUT=180}"
   ```

4. **Create API Gateway Endpoint**

   ```bash
   # Create REST API
   aws apigateway create-rest-api \
     --name "upscaler-wake-api" \
     --description "API to wake upscaler spot instance"

   # Note the API ID
   API_ID="xxxxxxxxxx"

   # Get root resource ID
   aws apigateway get-resources --rest-api-id $API_ID
   ROOT_ID="xxxxxxxxxx"

   # Create resource
   aws apigateway create-resource \
     --rest-api-id $API_ID \
     --parent-id $ROOT_ID \
     --path-part "wake"

   # Note resource ID
   RESOURCE_ID="xxxxxxxxxx"

   # Create POST method
   aws apigateway put-method \
     --rest-api-id $API_ID \
     --resource-id $RESOURCE_ID \
     --http-method POST \
     --authorization-type NONE

   # Integrate with Lambda
   aws apigateway put-integration \
     --rest-api-id $API_ID \
     --resource-id $RESOURCE_ID \
     --http-method POST \
     --type AWS_PROXY \
     --integration-http-method POST \
     --uri "arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:ACCOUNT_ID:function:wake-upscaler/invocations"

   # Deploy API
   aws apigateway create-deployment \
     --rest-api-id $API_ID \
     --stage-name prod

   # Add Lambda permission
   aws lambda add-permission \
     --function-name wake-upscaler \
     --statement-id apigateway-invoke \
     --action lambda:InvokeFunction \
     --principal apigateway.amazonaws.com \
     --source-arn "arn:aws:execute-api:us-east-1:ACCOUNT_ID:$API_ID/*/*"
   ```

   **Your API Gateway URL:**
   ```
   https://$API_ID.execute-api.us-east-1.amazonaws.com/prod/wake
   ```

5. **Test Lambda Function**

   ```bash
   aws lambda invoke \
     --function-name wake-upscaler \
     --payload '{}' \
     response.json

   cat response.json
   ```

### Step 3: Configure Main Application

Update your main Next.js application to use the Lambda wake function:

1. **Add Environment Variables**

   Add to `.env.local` or `.env.production`:
   ```bash
   UPSCALER_WAKE_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod/wake
   UPSCALER_INSTANCE_ID=i-xxxxxxxxx
   ```

2. **Update Upload API**

   Modify `/src/app/api/uploads/route.ts`:
   ```typescript
   const UPSCALER_WAKE_API_URL = process.env.UPSCALER_WAKE_API_URL;

   export async function POST(request: NextRequest) {
     // ... existing code ...

     // Wake upscaler instance if needed
     console.log('Waking upscaler instance...');
     const wakeResponse = await fetch(UPSCALER_WAKE_API_URL, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' }
     });

     const wakeData = await wakeResponse.json();

     if (wakeData.status !== 'ready') {
       return NextResponse.json(
         { error: 'Upscaler service not ready, please try again in a moment' },
         { status: 503 }
       );
     }

     const upscalerUrl = wakeData.upscaler_url;

     // Submit to upscaling service
     const upscaleFormData = new FormData();
     upscaleFormData.append('file', file);
     upscaleFormData.append('scale', scale.toString());

     const upscaleResponse = await fetch(`${upscalerUrl}/upscale`, {
       method: 'POST',
       body: upscaleFormData,
     });

     // ... rest of existing code ...
   }
   ```

### Step 4: Testing End-to-End

1. **Test Upload Flow**
   - Go to your application
   - Upload an image through the user gallery
   - Monitor Lambda CloudWatch logs
   - Verify instance starts
   - Check upscaling completes

2. **Test Auto-Shutdown**
   - Wait 5 minutes after last activity
   - SSH into instance (if running)
   - Check logs: `sudo tail -f /var/log/upscaler/autoshutdown.log`
   - Verify instance shuts down automatically

3. **Monitor Costs**
   ```bash
   # Check spot instance runtime
   aws ec2 describe-instances --instance-ids $INSTANCE_ID \
     --query 'Reservations[0].Instances[0].LaunchTime'
   ```

## Monitoring and Maintenance

### CloudWatch Logs

Lambda logs:
```bash
aws logs tail /aws/lambda/wake-upscaler --follow
```

### EC2 Instance Logs

SSH into instance:
```bash
# Upscaler service logs
sudo journalctl -u upscaler -f

# Auto-shutdown logs
sudo journalctl -u upscaler-autoshutdown -f

# Application logs
sudo tail -f /var/log/upscaler/upscaler.log
```

### Cost Monitoring

Set up CloudWatch billing alert:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name upscaler-cost-alert \
  --alarm-description "Alert if upscaler costs exceed $20/month" \
  --metric-name EstimatedCharges \
  --namespace AWS/Billing \
  --statistic Maximum \
  --period 21600 \
  --threshold 20 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

## Troubleshooting

### Instance won't start
- Check spot request status
- Verify IAM permissions on Lambda role
- Check CloudWatch logs for Lambda errors

### Upscaler service not responding
- SSH into instance
- Check service status: `sudo systemctl status upscaler`
- Check logs: `sudo journalctl -u upscaler -n 50`
- Verify GPU: `nvidia-smi`
- Test health: `curl http://localhost:8000/health`

### Auto-shutdown not working
- Check service: `sudo systemctl status upscaler-autoshutdown`
- Check activity file: `cat /tmp/last_upscale_activity`
- Review logs: `sudo tail -f /var/log/upscaler/autoshutdown.log`

### Costs higher than expected
- Check instance uptime: `aws ec2 describe-instances`
- Review auto-shutdown logs
- Reduce `IDLE_TIMEOUT` environment variable (currently 5 min)
- Consider using smaller instance type for testing

## Production Deployment Checklist

- [ ] Security group configured with minimal access
- [ ] SSH key pair created and secured
- [ ] IAM roles follow least-privilege principle
- [ ] API Gateway has authentication/rate limiting
- [ ] CloudWatch alarms configured for costs
- [ ] Backup strategy for model weights
- [ ] Monitoring dashboard created
- [ ] Error handling in main application
- [ ] Retry logic for failed upscales
- [ ] User notification system for long-running jobs

## File Structure

```
aws-deployment/
├── README.md                           # This file
├── lambda/
│   └── wake-upscaler/
│       ├── lambda_function.py         # Lambda wake function
│       ├── requirements.txt           # Python dependencies
│       └── wake-upscaler.zip          # Deployment package
└── spot-instance/
    ├── bootstrap.sh                    # EC2 setup script
    └── auto_shutdown.py               # Auto-shutdown monitor
```

## Support

For issues or questions:
1. Check CloudWatch logs
2. Review this documentation
3. Test components individually
4. Contact AWS support for infrastructure issues

## Next Steps

After deployment:
1. Monitor costs for first week
2. Adjust idle timeout if needed
3. Consider multi-region deployment for redundancy
4. Implement caching layer for frequently upscaled images
5. Add queue system for batch processing
