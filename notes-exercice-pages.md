# Exercice — site de trois pages

Site : Atelier Lume, slug `27db6ae1`.

- Accueil — `http://localhost:5173/s/27db6ae1`
- La boutique — `/la-boutique`
- L’atelier — `/l-atelier`

## Corrigé

1. Le menu est commun. Il est construit à partir des pages et s’affiche en haut de chacune, même vide.
2. Monter / Descendre déplace un bloc. Un menu ajouté depuis la bibliothèque se place en haut. Un autre bloc se place après le bloc sélectionné.
3. Le menu ne dépend plus d’une copie exacte du nom. Un lien libre du bloc Navigation ignore la différence entre apostrophe droite et apostrophe typographique.
4. Deux pages du même nom ont chacune leur entrée de menu et leur adresse.
5. Une adresse inconnue affiche « Cette page n’existe pas », avec un retour à l’accueil.
6. Renommer une page ne change plus son adresse. « Reprendre le nom dans l’adresse » le fait exprès, et l’ancienne adresse continue d’ouvrir la page.
7. Largeur, espacement et couleurs sont libellés comme ceux du site.
8. L’accueil ne se retire pas. Les autres pages demandent une confirmation.
9. Les pages autres que l’accueil se montent et se descendent. L’accueil reste en premier.
10. Un nom vide ne produit plus l’adresse `/page`. L’adresse déjà donnée est conservée ; sinon elle devient `/sans-nom`.
11. La page courante est soulignée dans le menu.
12. L’onglet du navigateur prend le nom du site, et celui de la page quand ce n’est pas l’accueil.

Les anciens blocs Navigation du site d’exercice ont été retirés : le menu du site les remplace.
