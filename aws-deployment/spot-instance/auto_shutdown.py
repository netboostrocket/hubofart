#!/usr/bin/env python3
"""
Auto-shutdown script for upscaler spot instance

Monitors activity and shuts down the instance after a period of inactivity
to save costs. This script should run in the background on the EC2 instance.

Usage:
    python3 auto_shutdown.py &

Configuration via environment variables:
    IDLE_TIMEOUT: Minutes of inactivity before shutdown (default: 5)
    CHECK_INTERVAL: Seconds between activity checks (default: 30)
    ACTIVITY_FILE: Path to file tracking last activity (default: /tmp/last_upscale_activity)
"""

import os
import time
import subprocess
import logging
from datetime import datetime, timedelta

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('/var/log/auto_shutdown.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Configuration
IDLE_TIMEOUT_MINUTES = int(os.environ.get('IDLE_TIMEOUT', 5))
CHECK_INTERVAL_SECONDS = int(os.environ.get('CHECK_INTERVAL', 30))
ACTIVITY_FILE = os.environ.get('ACTIVITY_FILE', '/tmp/last_upscale_activity')


def get_last_activity_time():
    """
    Get the timestamp of last activity

    Returns:
        datetime: Last activity time, or None if no activity file exists
    """
    try:
        if os.path.exists(ACTIVITY_FILE):
            mtime = os.path.getmtime(ACTIVITY_FILE)
            return datetime.fromtimestamp(mtime)
        else:
            logger.warning(f"Activity file not found: {ACTIVITY_FILE}")
            return None
    except Exception as e:
        logger.error(f"Error reading activity file: {e}")
        return None


def check_upscaler_active():
    """
    Check if upscaler service is currently processing jobs

    Returns:
        bool: True if service is active, False otherwise
    """
    try:
        # Check if upscaler process is using significant CPU
        result = subprocess.run(
            ['ps', 'aux'],
            capture_output=True,
            text=True,
            timeout=5
        )

        # Look for python processes with high CPU usage
        for line in result.stdout.split('\n'):
            if 'python' in line.lower() and 'upscaler' in line.lower():
                parts = line.split()
                if len(parts) > 2:
                    try:
                        cpu_usage = float(parts[2])
                        if cpu_usage > 10:  # More than 10% CPU usage
                            logger.info(f"Upscaler process active (CPU: {cpu_usage}%)")
                            return True
                    except (ValueError, IndexError):
                        pass

        return False
    except Exception as e:
        logger.error(f"Error checking upscaler activity: {e}")
        return False


def check_gpu_active():
    """
    Check if GPU is currently being used

    Returns:
        bool: True if GPU is active, False otherwise
    """
    try:
        result = subprocess.run(
            ['nvidia-smi', '--query-gpu=utilization.gpu', '--format=csv,noheader,nounits'],
            capture_output=True,
            text=True,
            timeout=5
        )

        if result.returncode == 0:
            gpu_usage = int(result.stdout.strip())
            logger.info(f"GPU utilization: {gpu_usage}%")
            return gpu_usage > 5  # More than 5% GPU usage
    except FileNotFoundError:
        logger.warning("nvidia-smi not found, skipping GPU check")
    except Exception as e:
        logger.error(f"Error checking GPU activity: {e}")

    return False


def shutdown_instance():
    """
    Shut down the EC2 instance

    This uses the sudo shutdown command to gracefully shut down the instance.
    The instance will be in 'stopped' state and can be started again later.
    """
    logger.info("Initiating instance shutdown...")

    try:
        # Final check before shutdown
        if check_upscaler_active() or check_gpu_active():
            logger.warning("Activity detected during final check, aborting shutdown")
            return False

        # Log shutdown event
        logger.info("No activity detected, shutting down instance now")

        # Execute shutdown
        subprocess.run(['sudo', 'shutdown', '-h', 'now'], check=True)
        return True
    except Exception as e:
        logger.error(f"Error shutting down instance: {e}")
        return False


def main():
    """
    Main monitoring loop

    Continuously checks for activity and shuts down the instance
    after the configured idle timeout.
    """
    logger.info(f"Auto-shutdown monitor started")
    logger.info(f"Idle timeout: {IDLE_TIMEOUT_MINUTES} minutes")
    logger.info(f"Check interval: {CHECK_INTERVAL_SECONDS} seconds")
    logger.info(f"Activity file: {ACTIVITY_FILE}")

    consecutive_idle_checks = 0
    required_idle_checks = (IDLE_TIMEOUT_MINUTES * 60) // CHECK_INTERVAL_SECONDS

    while True:
        try:
            # Check for active processing
            is_upscaler_active = check_upscaler_active()
            is_gpu_active = check_gpu_active()

            # Check last activity time
            last_activity = get_last_activity_time()

            if is_upscaler_active or is_gpu_active:
                logger.info("System is active (processing jobs)")
                consecutive_idle_checks = 0

                # Update activity file
                try:
                    with open(ACTIVITY_FILE, 'w') as f:
                        f.write(datetime.now().isoformat())
                except Exception as e:
                    logger.error(f"Error updating activity file: {e}")

            elif last_activity:
                idle_time = datetime.now() - last_activity
                idle_minutes = idle_time.total_seconds() / 60

                logger.info(f"System idle for {idle_minutes:.1f} minutes")

                if idle_minutes >= IDLE_TIMEOUT_MINUTES:
                    consecutive_idle_checks += 1
                    logger.info(f"Idle check {consecutive_idle_checks}/{required_idle_checks}")

                    if consecutive_idle_checks >= required_idle_checks:
                        logger.warning(f"System idle for {idle_minutes:.1f} minutes, initiating shutdown")
                        shutdown_instance()
                        break
                else:
                    consecutive_idle_checks = 0
            else:
                logger.info("No activity file found, system considered active")
                consecutive_idle_checks = 0

            # Sleep until next check
            time.sleep(CHECK_INTERVAL_SECONDS)

        except KeyboardInterrupt:
            logger.info("Auto-shutdown monitor stopped by user")
            break
        except Exception as e:
            logger.error(f"Error in monitoring loop: {e}")
            time.sleep(CHECK_INTERVAL_SECONDS)


if __name__ == '__main__':
    main()
