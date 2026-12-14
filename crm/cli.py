import argparse
import csv
import json
from .store import Store

def main():
    p=argparse.ArgumentParser(description='Local CRM; never sends email')
    p.add_argument('--db',default='crm.sqlite')
    p.add_argument('--workspace',default='local')
    subs=p.add_subparsers(dest='command',required=True)
    subs.add_parser('init')
    subs.add_parser('stats')
    imp=subs.add_parser('import-organizations')
    imp.add_argument('csv',help='Approved organization list: name,website,source')
    args=p.parse_args()
    store=Store(args.db,args.workspace)
    if args.command=='import-organizations':
        added=duplicates=0
        with open(args.csv,newline='',encoding='utf-8-sig') as f:
            for row in csv.DictReader(f):
                if store.add_organization(row['name'],row['website'],row['source']): added+=1
                else: duplicates+=1
        print(json.dumps({'added':added,'duplicates':duplicates}))
    else:
        print(json.dumps(store.stats(),indent=2))

if __name__=='__main__':
    main()
