from django.db import models


class SimulationRun(models.Model):
    scenario_id = models.CharField(max_length=50)
    scenario_name = models.CharField(max_length=100)
    triggered_by = models.ForeignKey(
        'users.CustomUser', on_delete=models.SET_NULL, null=True
    )
    target_zone = models.ForeignKey(
        'network.NetworkZone', on_delete=models.SET_NULL, null=True, blank=True
    )
    started_at = models.DateTimeField(auto_now_add=True)
    alerts_created = models.IntegerField(default=0)
    devices_compromised = models.IntegerField(default=0)

    class Meta:
        ordering = ['-started_at']

    def __str__(self):
        return f'{self.scenario_name} by {self.triggered_by} at {self.started_at:%Y-%m-%d %H:%M}'
