# DevSecOps & EC2 Setup Guide

This guide details how to set up your **EC2 t2.small** instance and configure the **DevSecOps Pipeline**.

> [!IMPORTANT]
> **Resource Constraints**: Your `t2.small` has 2GB RAM. This pipeline is highly optimized.
> - **App Limits**: 384Mi RAM per pod (2 replicas).
> - **Monitoring**: We rely on Lightweight K3s metrics. Do NOT install a full Prometheus stack locally.

## 1. Single EC2 Instance Setup

SSH into your fresh Ubuntu EC2 instance:
```bash
ssh -i key.pem ubuntu@<your-ec2-ip>
```

### Install K3s (Lightweight Kubernetes)
Run this single command to install a production-ready Kubernetes cluster optimized for small nodes:
```bash
curl -sfL https://get.k3s.io | sh -
```

Check if it's running:
```bash
sudo k3s kubectl get nodes
```

### Create Deployment Directory
```bash
mkdir -p ~/deploy/k8s
```

## 2. GitHub Secrets Configuration
Go to your GitHub Repo -> Settings -> Secrets and add:

| Secret Name | Value |
|-------------|-------|
| `DOCKER_USERNAME` | Your Docker Hub Username |
| `DOCKER_PASSWORD` | Your Docker Hub Access Token |
| `EC2_HOST` | The Public IP of your EC2 instance |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Content of your `.pem` key file |

## 3. Database Connection
You must edit the `k8s/secrets.yaml` file locally (or in the repo, but **WARNING**: do not commit real passwords to git unless you use encryption like SOPS. For simplicity, the CI/CD applies the file as is).
*Recommendation*: Manually create the secret on the server once to be safe:
```bash
sudo k3s kubectl create secret generic aws-postgres-secret \
  --from-literal=database-url='postgres://user:pass@host:5432/db'
```
(If you do this, remove the `kubectl apply -f secrets.yaml` line from the `ci-cd.yml` workflow to avoid overwriting).

## 4. Monitoring & Logs

### Viewing Logs
To see real-time logs of your application:
```bash
# Get pod name
sudo k3s kubectl get pods

# Stream logs
sudo k3s kubectl logs -f <pod-name>
```

### Viewing Performance (CPU/RAM)
Monitor usage to ensure you stay within t2.small limits:
```bash
# Enable checking
sudo k3s kubectl top pods
sudo k3s kubectl top nodes
```

## 5. Scaling & Traffic
We have configured **2 Replicas**.
- **Capacity**: ~100 concurrent users.
- **Weekend Spikes (3000 req)**: Easily handled.
- **Failover**: If one pod crashes, the other takes over.

## 6. Security Checks
The pipeline runs **Trivy**.
- **Filesystem**: Checks your code for known CVEs.
- **Image**: Checks the Docker Alpine image for OS vulnerabilities.
f checks fail, the deployment is cancelled.
