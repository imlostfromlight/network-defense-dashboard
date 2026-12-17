"""
Run: python seed.py
Creates demo users, zones, devices, and alerts.
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from users.models import CustomUser
from network.models import NetworkZone, Device, Alert

# Users
users_data = [
    {'username': 'superadmin', 'password': 'admin1234', 'security_level': 4, 'department': 'IT Security'},
    {'username': 'netadmin',   'password': 'admin1234', 'security_level': 3, 'department': 'Network'},
    {'username': 'analyst',    'password': 'admin1234', 'security_level': 2, 'department': 'SOC'},
    {'username': 'viewer',     'password': 'admin1234', 'security_level': 1, 'department': 'HR'},
]
for u in users_data:
    if not CustomUser.objects.filter(username=u['username']).exists():
        user = CustomUser.objects.create_user(
            username=u['username'], password=u['password'],
            security_level=u['security_level'], department=u['department']
        )
        print(f'Created user: {user}')

# Zones
zones_data = [
    {'name': 'Public DMZ',       'zone_type': 'dmz',        'min_clearance': 1, 'ip_range': '10.0.0.0/24'},
    {'name': 'Internal Network', 'zone_type': 'internal',   'min_clearance': 2, 'ip_range': '192.168.1.0/24'},
    {'name': 'Server Farm',      'zone_type': 'internal',   'min_clearance': 2, 'ip_range': '192.168.2.0/24'},
    {'name': 'Restricted Zone',  'zone_type': 'restricted', 'min_clearance': 3, 'ip_range': '10.10.0.0/24'},
    {'name': 'Management VLAN',  'zone_type': 'restricted', 'min_clearance': 4, 'ip_range': '172.16.0.0/24'},
]
zones = {}
for z in zones_data:
    obj, _ = NetworkZone.objects.get_or_create(name=z['name'], defaults=z)
    zones[z['name']] = obj
    print(f'Zone: {obj}')

# Devices
devices_data = [
    {'name': 'Edge Router',      'ip_address': '10.0.0.1',     'device_type': 'router',      'zone': 'Public DMZ',       'status': 'online'},
    {'name': 'DMZ Firewall',     'ip_address': '10.0.0.2',     'device_type': 'firewall',    'zone': 'Public DMZ',       'status': 'online'},
    {'name': 'Web Server',       'ip_address': '10.0.0.10',    'device_type': 'server',      'zone': 'Public DMZ',       'status': 'online'},
    {'name': 'Core Switch',      'ip_address': '192.168.1.1',  'device_type': 'switch',      'zone': 'Internal Network', 'status': 'online'},
    {'name': 'HR Workstation',   'ip_address': '192.168.1.50', 'device_type': 'workstation', 'zone': 'Internal Network', 'status': 'online'},
    {'name': 'DB Server',        'ip_address': '192.168.2.10', 'device_type': 'server',      'zone': 'Server Farm',      'status': 'online'},
    {'name': 'App Server',       'ip_address': '192.168.2.11', 'device_type': 'server',      'zone': 'Server Farm',      'status': 'compromised'},
    {'name': 'Internal FW',      'ip_address': '10.10.0.1',   'device_type': 'firewall',    'zone': 'Restricted Zone',  'status': 'online'},
    {'name': 'SCADA Controller', 'ip_address': '10.10.0.50',  'device_type': 'iot',         'zone': 'Restricted Zone',  'status': 'online'},
    {'name': 'Mgmt Switch',      'ip_address': '172.16.0.1',  'device_type': 'switch',      'zone': 'Management VLAN',  'status': 'online'},
]
devices = {}
for d in devices_data:
    zone = zones[d.pop('zone')]
    obj, _ = Device.objects.get_or_create(ip_address=d['ip_address'], defaults={**d, 'zone': zone})
    devices[obj.name] = obj
    print(f'Device: {obj}')

# Alerts
alerts_data = [
    {
        'title': 'Brute Force Attempt on Web Server',
        'description': 'Multiple failed SSH login attempts detected from 203.0.113.42',
        'severity': 3, 'zone': 'Public DMZ', 'device': 'Web Server', 'min_clearance_to_view': 1,
    },
    {
        'title': 'Compromised App Server Detected',
        'description': 'Unusual outbound connections and process spawning on App Server',
        'severity': 4, 'zone': 'Server Farm', 'device': 'App Server', 'min_clearance_to_view': 2,
    },
    {
        'title': 'Unauthorized Port Scan',
        'description': 'Internal host 192.168.1.77 is scanning Restricted Zone ports',
        'severity': 3, 'zone': 'Restricted Zone', 'min_clearance_to_view': 3,
    },
    {
        'title': 'Firewall Rule Modification',
        'description': 'DMZ Firewall rules were modified outside maintenance window',
        'severity': 2, 'zone': 'Public DMZ', 'device': 'DMZ Firewall', 'min_clearance_to_view': 1,
    },
    {
        'title': 'SCADA Anomaly',
        'description': 'Unusual command sequences sent to SCADA Controller',
        'severity': 4, 'zone': 'Restricted Zone', 'device': 'SCADA Controller', 'min_clearance_to_view': 3,
    },
]
for a in alerts_data:
    zone_name = a.pop('zone', None)
    device_name = a.pop('device', None)
    zone = zones.get(zone_name)
    device = devices.get(device_name) if device_name else None
    if not Alert.objects.filter(title=a['title']).exists():
        alert = Alert.objects.create(**a, zone=zone, device=device)
        print(f'Alert: {alert}')

print('\nDone! Demo data created.')
print('Login credentials: superadmin/admin1234, netadmin/admin1234, analyst/admin1234, viewer/admin1234')
