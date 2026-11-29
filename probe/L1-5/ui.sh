#!/usr/bin/env bash
# What floci-ui 0.8.0 (http://localhost:3023, the l1p5-floci-ui container) lists: its backend's JSON.
# Needs `run.sh keep` first. The pages are /cloud-explorer/aws/xray and /cloud-explorer/aws/logs.
curl -s localhost:3023/api/clouds/aws/status; echo
curl -s 'localhost:3023/api/clouds/aws/services/xray/resources?search=' | python3 -c '
import sys,json
for t in json.load(sys.stdin):
  m=t["metadata"]; print(t["id"], m["duration"], m["entryPoint"], m["httpStatus"], t["status"])'
