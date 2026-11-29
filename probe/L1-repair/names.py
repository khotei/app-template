# Prints what this tree's state holds for the stage, in the `key: 'value'` lines a deploy log ends
# with, so probe/L1-6/check.ts can prove the stage from the state alone (after a drift repair,
# before any deploy). Usage: python3 names.py <stage>
import glob
import json
import sys

stage = sys.argv[1]
attr = lambda id: json.load(open(f'.alchemy/state/ProbeL16/{stage}/{id}.json'))['attr']
for queue in ('UserMessageCreated', 'ChatInitialized', 'MessageRetried'):
    print(f"{queue}: '{attr(queue)['queueUrl']}'")
print(f"bucketName: '{attr('Attachments')['bucketName']}'")
print(f"endpointAddress: '{attr('Db')['endpointAddress']}'")
print(f"dbInstanceIdentifier: '{attr('Db')['dbInstanceIdentifier']}'")
