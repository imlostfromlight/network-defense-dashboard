from django.db import models
from django.utils import timezone


class NetworkZone(models.Model):
    ZONE_TYPES = [
        ('public', 'Public'),
        ('dmz', 'DMZ'),
        ('internal', 'Internal'),
        ('restricted', 'Restricted'),
    ]
    name = models.CharField(max_length=100, unique=True)
    zone_type = models.CharField(max_length=20, choices=ZONE_TYPES)
    description = models.TextField(blank=True)
    ip_range = models.CharField(max_length=50, blank=True)
    min_clearance = models.IntegerField(default=1)

    def __str__(self):
        return f'{self.name} ({self.zone_type})'


class Device(models.Model):
    STATUS_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
        ('compromised', 'Compromised'),
        ('maintenance', 'Maintenance'),
    ]
    DEVICE_TYPES = [
        ('router', 'Router'),
        ('switch', 'Switch'),
        ('firewall', 'Firewall'),
        ('server', 'Server'),
        ('workstation', 'Workstation'),
        ('iot', 'IoT'),
    ]
    name = models.CharField(max_length=100)
    ip_address = models.GenericIPAddressField()
    mac_address = models.CharField(max_length=17, blank=True)
    device_type = models.CharField(max_length=20, choices=DEVICE_TYPES)
    zone = models.ForeignKey(NetworkZone, on_delete=models.CASCADE, related_name='devices')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='online')
    description = models.TextField(blank=True)
    last_seen = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.name} ({self.ip_address})'


class Alert(models.Model):
    SEVERITY_CHOICES = [
        (1, 'Low'),
        (2, 'Medium'),
        (3, 'High'),
        (4, 'Critical'),
    ]
    title = models.CharField(max_length=200)
    description = models.TextField()
    severity = models.IntegerField(choices=SEVERITY_CHOICES)
    zone = models.ForeignKey(
        NetworkZone, on_delete=models.SET_NULL, null=True, blank=True, related_name='alerts'
    )
    device = models.ForeignKey(
        Device, on_delete=models.SET_NULL, null=True, blank=True, related_name='alerts'
    )
    min_clearance_to_view = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved = models.BooleanField(default=False)
    resolved_by = models.ForeignKey(
        'users.CustomUser', on_delete=models.SET_NULL, null=True, blank=True
    )
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'[{self.get_severity_display()}] {self.title}'

    def resolve(self, user):
        self.resolved = True
        self.resolved_by = user
        self.resolved_at = timezone.now()
        self.save()
