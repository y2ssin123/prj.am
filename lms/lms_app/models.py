# lms_app/models.py
from django.db import models
from datetime import date

# Keep values exactly as the frontend expects
TYPE_CHOICES = [
    ("pc", "PC"),
    ("clavier", "Clavier"),
    ("souris", "Souris"),
    ("ecran", "Écran"),        # value must be 'ecran' (no accent) for filters
    ("imprimante", "Imprimante"),
]


class Personne(models.Model):
    matricule = models.CharField(max_length=20, primary_key=True)
    nom = models.CharField(max_length=100)
    email = models.EmailField(blank=True)
    cin = models.CharField(max_length=20, blank=True)
    telephone = models.CharField(max_length=20, blank=True)

    class Meta:
        ordering = ["matricule"]

    def __str__(self) -> str:
        return f"{self.nom} - {self.matricule}"


class Site(models.Model):
    site_number = models.CharField(max_length=50, unique=True)
    site_name = models.CharField(max_length=100)
    adresse = models.CharField(max_length=200, blank=True)
    telephone = models.CharField(max_length=20, blank=True)

    class Meta:
        ordering = ["site_number"]

    def __str__(self) -> str:
        return f"{self.site_number} - {self.site_name}"


class Materiel(models.Model):
    serie = models.CharField(max_length=100, unique=True)
    type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    marque = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    date_achat = models.DateField()
    inventaire = models.CharField(max_length=50)
    garantie = models.CharField(max_length=50, blank=True)
    anciennete = models.CharField(max_length=50, blank=True)
    personne = models.ForeignKey(Personne, on_delete=models.SET_NULL, null=True, blank=True)
    site = models.ForeignKey(Site, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ["-date_achat", "serie"]

    def __str__(self) -> str:
        return self.serie

    def save(self, *args, **kwargs):
        """
        Auto-compute 'anciennete' (years since purchase) before save.
        Example value: '2 ans'
        """
        if self.date_achat:
            today = date.today()
            years = today.year - self.date_achat.year - (
                (today.month, today.day) < (self.date_achat.month, self.date_achat.day)
            )
            if years < 0:
                years = 0
            self.anciennete = f"{years} ans"
        super().save(*args, **kwargs)
