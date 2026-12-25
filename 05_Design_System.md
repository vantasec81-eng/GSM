# 05 — Design System
## Journal numérique GSM — Groupe Safen Médias

| Information | Valeur |
|---|---|
| Projet | Journal numérique GSM |
| Document | Design System |
| Fichier | `05_Design_System.md` |
| Version | 1.0 |
| Statut | Spécification de conception |
| Langue | Français |
| Plateforme | Web responsive |
| Interfaces | Site public et back-office |

---

# 1. Objectif

Ce document définit le système de design officiel de GSM.

Il établit les fondations visuelles et les règles de construction des interfaces afin de garantir :

- Une identité graphique reconnaissable.
- Une expérience homogène entre les pages.
- Une interface professionnelle et moderne.
- Une bonne lisibilité des contenus journalistiques.
- Une cohérence entre le site public et le back-office.
- Une bibliothèque de composants réutilisables.
- Une intégration frontend prévisible.

Le Design System est la référence pour toute nouvelle interface développée dans GSM.

# 2. Direction artistique

## 2.1 Positionnement visuel

GSM doit être perçu comme un véritable média numérique généraliste.

La direction artistique doit combiner :

- La sobriété d'un journal professionnel.
- La modernité d'un média numérique.
- Une hiérarchie éditoriale forte.
- Une identité visuelle distinctive.
- Une expérience de lecture confortable.

Le résultat ne doit pas ressembler à un simple blog ou à un tableau de bord administratif générique.

## 2.2 Principes de conception

1. Le contenu éditorial est prioritaire.
2. La typographie structure l'information.
3. Les couleurs de marque sont utilisées avec modération.
4. Les composants sont cohérents et réutilisables.
5. Les interfaces restent sobres.
6. Les animations ne doivent jamais gêner la lecture.
7. Les interactions doivent être prévisibles.

## 2.3 Référence de marque

Le logo officiel GSM constitue la référence de l'identité visuelle.

Décision du 2026-12-25 : à la demande du porteur du projet, le rouge et le noir du logo sont plus présents (en-tête, navigation, à la une, pied de page, menu du back-office).

La palette proposée dans ce document est une base de travail. Elle devra être vérifiée et ajustée à partir du logo officiel avant validation définitive.

# 3. Design Tokens

Les tokens sont les valeurs visuelles centralisées utilisées dans toute l'application.

Ils ne doivent pas être dispersés arbitrairement dans les composants.

## 3.1 Couleurs

### Couleurs de marque

| Token | Valeur | Usage |
|---|---|---|
| `brand-50` | `#FFF1F1` | Fond léger de marque |
| `brand-100` | `#FFE0E0` | Surfaces secondaires |
| `brand-200` | `#FFC5C5` | Bordures accentuées |
| `brand-500` | `#B5121B` | Couleur principale |
| `brand-600` | `#990F18` | Hover |
| `brand-700` | `#790D14` | Active |
| `brand-900` | `#45070B` | Accent sombre |

### Couleurs neutres

| Token | Valeur | Usage |
|---|---|---|
| `neutral-0` | `#FFFFFF` | Blanc |
| `neutral-50` | `#FAFAFA` | Fond léger |
| `neutral-100` | `#F5F5F5` | Fond secondaire |
| `neutral-200` | `#E5E5E5` | Bordures |
| `neutral-300` | `#D4D4D4` | Séparateurs |
| `neutral-400` | `#A3A3A3` | Texte désactivé |
| `neutral-500` | `#737373` | Texte secondaire |
| `neutral-600` | `#525252` | Texte secondaire fort |
| `neutral-700` | `#404040` | Titres secondaires |
| `neutral-800` | `#262626` | Texte principal |
| `neutral-900` | `#171717` | Texte fort |

### Couleurs sémantiques

| Token | Valeur | Usage |
|---|---|---|
| `success-500` | `#15803D` | Succès |
| `success-50` | `#F0FDF4` | Fond de succès |
| `warning-500` | `#D97706` | Avertissement |
| `warning-50` | `#FFFBEB` | Fond avertissement |
| `danger-500` | `#DC2626` | Erreur |
| `danger-50` | `#FEF2F2` | Fond erreur |
| `info-500` | `#2563EB` | Information |
| `info-50` | `#EFF6FF` | Fond information |

### Règles d'utilisation

- `brand-500` est réservé aux actions principales et accents de marque.
- Les couleurs neutres dominent les surfaces.
- Les couleurs sémantiques indiquent un état, jamais une décoration.
- Une couleur ne doit pas être le seul moyen de communiquer une information.
- Les contrastes doivent respecter WCAG 2.2 AA.

## 3.2 Typographie

### Familles

- Titres éditoriaux : `Manrope`.
- Corps de texte : `Inter`.
- Interface et back-office : `Inter`.

Polices de secours :

`sans-serif`

### Échelle typographique

| Token | Taille | Line-height | Usage |
|---|---:|---:|---|
| `text-xs` | 12 px | 16 px | Métadonnées |
| `text-sm` | 14 px | 20 px | Texte secondaire |
| `text-base` | 16 px | 24 px | Interface |
| `text-lg` | 18 px | 28 px | Texte important |
| `text-xl` | 20 px | 28 px | Titres de cartes |
| `text-2xl` | 24 px | 32 px | Sous-titres |
| `text-3xl` | 30 px | 36 px | Titres de section |
| `text-4xl` | 36 px | 40 px | Titres principaux |
| `text-5xl` | 48 px | 1.1 | Grand titre éditorial |

### Graisses

| Token | Valeur |
|---|---|
| `font-regular` | 400 |
| `font-medium` | 500 |
| `font-semibold` | 600 |
| `font-bold` | 700 |
| `font-extrabold` | 800 |

### Règles éditoriales

- Les titres utilisent principalement Manrope.
- Les textes d'articles utilisent Inter.
- Les titres ne doivent pas être systématiquement en majuscules.
- Les paragraphes doivent rester confortables à lire.
- Les textes longs doivent avoir une largeur contrôlée.
- Les métadonnées doivent être visuellement secondaires.

## 3.3 Espacements

Échelle basée sur 4 px.

| Token | Valeur |
|---|---:|
| `space-1` | 4 px |
| `space-2` | 8 px |
| `space-3` | 12 px |
| `space-4` | 16 px |
| `space-5` | 20 px |
| `space-6` | 24 px |
| `space-8` | 32 px |
| `space-10` | 40 px |
| `space-12` | 48 px |
| `space-16` | 64 px |
| `space-20` | 80 px |
| `space-24` | 96 px |

## 3.4 Rayons

| Token | Valeur | Usage |
|---|---:|---|
| `radius-sm` | 4 px | Petits éléments |
| `radius-md` | 6 px | Champs et boutons |
| `radius-lg` | 10 px | Cartes |
| `radius-xl` | 12 px | Modales |
| `radius-2xl` | 16 px | Grandes surfaces |
| `radius-full` | 9999 px | Badges et avatars |

Les rayons doivent rester modérés pour conserver une identité journalistique.

## 3.5 Ombres

| Token | Usage |
|---|---|
| `shadow-xs` | Élévation légère |
| `shadow-sm` | Cartes |
| `shadow-md` | Menus et popovers |
| `shadow-lg` | Modales |

Les ombres doivent rester discrètes. Les bordures et les contrastes de surface sont préférés aux ombres fortes.

## 3.6 Bordures

- Bordure standard : 1 px.
- Bordure forte : 1 px avec contraste supérieur.
- Séparateur : 1 px.
- Focus : contour visible de 2 px minimum.

# 4. Layout et grilles

## 4.1 Conteneur principal

Largeur maximale :

`1280px`

Marges horizontales :

- Mobile : 16 px.
- Tablette : 24 px.
- Desktop : 32 px.

## 4.2 Breakpoints

| Nom | Valeur |
|---|---:|
| `sm` | 640 px |
| `md` | 768 px |
| `lg` | 1024 px |
| `xl` | 1280 px |
| `2xl` | 1536 px |

## 4.3 Grille éditoriale

La page d'accueil peut utiliser :

- Une grande colonne éditoriale.
- Une colonne secondaire.
- Une zone publicitaire.

La largeur de la colonne de lecture d'un article doit rester limitée afin de favoriser le confort visuel.

## 4.4 Back-office

Le back-office utilise :

- Sidebar fixe sur desktop.
- Header horizontal.
- Zone de contenu flexible.
- Grilles de cartes statistiques.
- Tables responsives.

Sur mobile, la sidebar devient une navigation compacte.

# 5. Composants fondamentaux

Chaque composant doit respecter les tokens définis précédemment.

## 5.1 Boutons

Variantes :

| Variante | Usage |
|---|---|
| Primary | Action principale |
| Secondary | Action secondaire |
| Outline | Action alternative |
| Ghost | Action discrète |
| Destructive | Action dangereuse |
| Link | Navigation textuelle |

Tailles :

- Small : 32 px.
- Medium : 40 px.
- Large : 48 px.

États :

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.

Règles :

- Libellés explicites.
- Icônes facultatives.
- Zone tactile confortable.
- Une seule action principale dominante par zone fonctionnelle.

## 5.2 Champs de formulaire

Composants :

- Input.
- Textarea.
- Select.
- Checkbox.
- Radio.
- Switch.
- Date picker.
- File upload.

Chaque champ doit prévoir :

- Label.
- Description facultative.
- État normal.
- État focus.
- État erreur.
- État disabled.
- Message de validation.

## 5.3 Badges

Variantes :

- Default.
- Brand.
- Success.
- Warning.
- Danger.
- Info.

Exemples de statuts éditoriaux :

| Statut | Variante |
|---|---|
| Brouillon | Default |
| Soumis | Info |
| En révision | Warning |
| Approuvé | Success |
| Publié | Success |
| Archivé | Default |
| Correction demandée | Danger |

Les badges doivent rester courts et compréhensibles.

## 5.4 Cards

Types :

- ArticleCard.
- FeaturedArticleCard.
- JournalistCard.
- DashboardMetricCard.
- CampaignCard.
- MediaCard.

Règles :

- Image avec ratio contrôlé.
- Titre lisible.
- Métadonnées discrètes.
- Survol léger.
- Bordure ou séparation cohérente.
- Aucun contenu essentiel uniquement accessible au survol.

## 5.5 Dialogues et modales

Utilisations :

- Confirmation.
- Formulaire court.
- Détails.
- Actions sensibles.

Règles :

- Titre explicite.
- Description facultative.
- Bouton de fermeture accessible.
- Gestion du focus.
- Fermeture clavier.
- Boutons d'action clairement identifiés.

## 5.6 Tables

Les tables du back-office doivent supporter :

- Tri.
- Pagination.
- Filtres.
- Sélection lorsque nécessaire.
- Actions par ligne.
- États vides.
- Chargement.
- Erreurs.

Sur mobile, une table peut être remplacée par une liste de cartes si sa largeur devient excessive.

## 5.7 Toasts et notifications

Types :

- Success.
- Error.
- Warning.
- Info.

Les notifications doivent être courtes, utiles et disparaître après un délai raisonnable, sauf lorsqu'une action nécessite une intervention.

# 6. Composants spécifiques au média

## 6.1 ArticleCard

Contenu :

- Image.
- Catégorie.
- Titre.
- Date.
- Résumé facultatif.

Variantes :

- Compact.
- Standard.
- Horizontal.
- Featured.

## 6.2 FeaturedArticle

Composant éditorial prioritaire.

Contenu :

- Grande image.
- Catégorie.
- Titre.
- Résumé.
- Auteur ou date.

Il doit attirer l'attention sans utiliser d'animations excessives.

## 6.3 ArticleMetadata

Affiche :

- Auteur.
- Date de publication.
- Date de mise à jour si disponible.
- Temps de lecture estimé.

Les informations doivent être fiables et provenir des données éditoriales.

## 6.4 ArticleContent

Le corps de l'article prend en charge :

- Paragraphes.
- Titres.
- Sous-titres.
- Images.
- Légendes.
- Citations.
- Listes.
- Liens.
- Vidéos intégrées autorisées.

Chaque type de contenu doit avoir une présentation cohérente.

## 6.5 AdvertisementSlot

Chaque emplacement publicitaire doit :

- Avoir des dimensions définies.
- Être identifiable comme publicité.
- Préserver l'espace nécessaire avant chargement.
- Être responsive.
- Ne pas perturber le contenu éditorial.

## 6.6 BreakingNewsBanner

Bandeau utilisé pour une actualité prioritaire.

Il doit :

- Être facilement identifiable.
- Afficher un texte court.
- Proposer un lien vers le contenu.
- Être désactivable depuis le back-office.

# 7. Composants du back-office

## 7.1 AdminSidebar

Contient les entrées de navigation autorisées.

États :

- Expanded.
- Collapsed.
- Active.
- Disabled.

## 7.2 AdminHeader

Contient :

- Titre de la page.
- Fil d'Ariane si nécessaire.
- Notifications.
- Profil utilisateur.

## 7.3 DashboardMetricCard

Contient :

- Libellé.
- Valeur.
- Évolution facultative.
- Icône facultative.

Les indicateurs doivent être basés sur des données réelles.

## 7.4 ArticleStatusBadge

Affiche les statuts éditoriaux définis dans le PRD.

Les couleurs doivent être identiques dans les listes, l'éditeur et les écrans de validation.

## 7.5 ArticleEditor

L'éditeur est organisé autour de la rédaction.

Il comprend :

- Zone de titre.
- Zone de résumé.
- Corps de l'article.
- Panneau de configuration.
- Actions éditoriales.

Les actions doivent dépendre des permissions et du statut de l'article.

## 7.6 MediaUploader

Fonctions :

- Sélection de fichier.
- Prévisualisation.
- Progression.
- Validation du type.
- Validation de la taille.
- Message d'erreur.
- Confirmation d'importation.

## 7.7 DataTable

Composant standard pour les données administratives.

Il doit être réutilisable pour :

- Articles.
- Commentaires.
- Campagnes.
- Utilisateurs.
- Médias.

# 8. Iconographie

Utiliser une seule bibliothèque d'icônes cohérente, par exemple Lucide.

Règles :

- Taille standard : 16 px, 20 px ou 24 px.
- Épaisseur cohérente.
- Pas de mélange de styles d'icônes.
- Les icônes décoratives doivent être ignorées par les technologies d'assistance.
- Les icônes seules doivent posséder un nom accessible.

# 9. Images et ratios

Ratios recommandés :

| Type | Ratio |
|---|---|
| Article principal | 16:9 |
| Carte standard | 16:9 |
| Portrait journaliste | 1:1 |
| Galerie | Ratio original |
| Bannière publicitaire | Selon emplacement |
| Image de partage | 1.91:1 |

Règles :

- Utiliser des images optimisées.
- Prévoir une image de remplacement.
- Ajouter les textes alternatifs nécessaires.
- Éviter les images étirées.
- Définir les dimensions pour limiter les décalages de mise en page.

# 10. Motion et animations

Les animations doivent être fonctionnelles.

Durées indicatives :

| Type | Durée |
|---|---:|
| Hover | 120 ms |
| Bouton | 150 ms |
| Menu | 180 ms |
| Dialogue | 200 ms |
| Transition de page | 200 ms |

Règles :

- Utiliser des transitions discrètes.
- Éviter les animations permanentes.
- Respecter `prefers-reduced-motion`.
- Ne pas animer les grands blocs de texte.
- Ne pas ralentir les interactions.

# 11. Accessibilité

Objectif : WCAG 2.2 AA.

Exigences :

- Contraste suffisant.
- Navigation clavier.
- Focus visible.
- Labels explicites.
- Textes alternatifs.
- Structure sémantique.
- Messages d'erreur accessibles.
- Gestion correcte des modales.
- Taille tactile confortable.
- Aucun statut communiqué uniquement par la couleur.

# 12. Organisation des composants frontend

Les composants doivent être organisés par responsabilité.

Structure indicative :

```text
src/
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── select.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── table.tsx
│   │   ├── skeleton.tsx
│   │   └── toast.tsx
│   │
│   ├── public/
│   │   ├── public-header.tsx
│   │   ├── public-footer.tsx
│   │   ├── article-card.tsx
│   │   ├── featured-article.tsx
│   │   ├── category-section.tsx
│   │   ├── article-content.tsx
│   │   └── advertisement-slot.tsx
│   │
│   └── admin/
│       ├── admin-sidebar.tsx
│       ├── admin-header.tsx
│       ├── dashboard-metric-card.tsx
│       ├── data-table.tsx
│       ├── article-status-badge.tsx
│       └── media-uploader.tsx
│
├── styles/
│   ├── globals.css
│   └── tokens.css
│
└── lib/
    └── design-system/
        └── cn.ts
```

Cette organisation est indicative. Elle doit être adaptée à l'architecture réelle du projet sans créer de dossiers ou d'abstractions inutiles.

# 13. Configuration des tokens CSS

Les tokens doivent être centralisés dans les variables CSS.

Exemple de base :

```css
:root {
  /* Brand */
  --brand-50: #fff1f1;
  --brand-100: #ffe0e0;
  --brand-200: #ffc5c5;
  --brand-500: #b5121b;
  --brand-600: #990f18;
  --brand-700: #790d14;
  --brand-900: #45070b;

  /* Neutrals */
  --neutral-0: #ffffff;
  --neutral-50: #fafafa;
  --neutral-100: #f5f5f5;
  --neutral-200: #e5e5e5;
  --neutral-300: #d4d4d4;
  --neutral-400: #a3a3a3;
  --neutral-500: #737373;
  --neutral-600: #525252;
  --neutral-700: #404040;
  --neutral-800: #262626;
  --neutral-900: #171717;

  /* Semantic */
  --success: #15803d;
  --warning: #d97706;
  --danger: #dc2626;
  --info: #2563eb;

  /* Surfaces */
  --background: var(--neutral-0);
  --surface: var(--neutral-50);
  --surface-muted: var(--neutral-100);

  /* Text */
  --foreground: var(--neutral-900);
  --muted-foreground: var(--neutral-500);

  /* Borders */
  --border: var(--neutral-200);

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
  --radius-xl: 12px;
}
```

Cette configuration constitue une base. Les variables devront être adaptées à la version exacte de Tailwind CSS et à la stratégie de thème retenue.

# 14. Règles de qualité visuelle

Avant de valider un écran, vérifier :

- La hiérarchie des titres.
- L'alignement des éléments.
- La cohérence des espacements.
- La lisibilité des textes.
- La cohérence des couleurs.
- La qualité des images.
- Le comportement responsive.
- Les états interactifs.
- L'accessibilité.
- La cohérence avec les autres pages.

Aucun écran ne doit introduire arbitrairement de nouvelles couleurs, typographies, rayons ou styles de boutons.

# 15. Critères d'acceptation

Le Design System est considéré comme implémenté lorsque :

- [ ] Les tokens de couleurs sont centralisés.
- [ ] Les échelles typographiques sont définies.
- [ ] Les espacements sont cohérents.
- [ ] Les rayons et bordures sont normalisés.
- [ ] Les boutons possèdent toutes leurs variantes.
- [ ] Les formulaires possèdent tous leurs états.
- [ ] Les badges de statut sont uniformes.
- [ ] Les cartes éditoriales sont réutilisables.
- [ ] Les composants du back-office sont standardisés.
- [ ] Les images respectent les ratios prévus.
- [ ] Les animations respectent les règles de mouvement.
- [ ] Les interfaces respectent les exigences d'accessibilité.
- [ ] Les composants sont utilisables sur mobile, tablette et desktop.
- [ ] La bibliothèque de composants est documentée.

# 16. Gouvernance du Design System

Toute modification importante du Design System doit être cohérente avec l'identité GSM.

Les règles suivantes s'appliquent :

1. Ne pas ajouter une couleur de marque sans justification.
2. Ne pas créer un composant qui duplique inutilement un composant existant.
3. Ne pas modifier un token global pour corriger un problème isolé.
4. Documenter les nouvelles variantes.
5. Vérifier les impacts sur le site public et le back-office.
6. Tester les composants sur mobile et desktop.
7. Préserver l'accessibilité.

---

**Fin du document 05 — Design System GSM**