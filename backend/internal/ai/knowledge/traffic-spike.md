# Playbook: Traffic spike
Reference: MITRE ATT&CK T1498 (Network Denial of Service). Project-authored guidance.

A sudden rise in connection volume from one source above a fixed threshold. This rule is a simple threshold, not anomaly detection: batch jobs, backups, deployments and retries after an outage commonly trigger it.

Investigation steps:
- Compare the volume with the same source's activity over the previous hours.
- Identify the destination service and whether it showed errors or latency during the spike.
- Check whether the source is an internal system with a scheduled job at that time.
- Review whether several sources spiked at the same moment against the same destination.
