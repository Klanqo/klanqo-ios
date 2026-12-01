# Klanqo voor iPhone

De iPhone-app van Klanqo: een Capacitor-schil om `klanqo.com/app`. GitHub Actions bouwt hem op een Mac,
zonder handtekening (`Klanqo.ipa`, onder Artifacts bij een run). De Klanqo-server ondertekent hem daarna zelf voor
de aangemelde iPhones (zie `server/ios.py` in muziekserver).

Opnieuw bouwen: Actions, "iPhone-app", Run workflow. Alleen nodig als deze schil verandert.
