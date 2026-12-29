# Bulles en pixels et Zzz

Conception du 2026-12-29, validée sur maquettes dans le terminal. La bulle en
caractères (`.---.`, `( )`) date du sprite ASCII ; elle passe en demi-blocs.

## Décisions

- **Quatre styles, choisis par le Cue**, dans une table totale : un nouveau Cue
  sans style ne compile pas.

  | Style | Cues |
  | --- | --- |
  | `biscuit` | `permission`, `granted`, `denied`, `choice` |
  | `thought` | `woke`, `long_work`, `big_diff`, `compacted`, `branch`, `stir` |
  | `shout` | `streak`, `retried` |
  | `party` | `hatched`, `evolved`, `todos_done`, `worktree` |

- **Une à trois lignes de 24 colonnes**, texte centré, retour à la ligne entre
  les mots. Un mot trop long est coupé ; au-delà de trois lignes, le texte finit
  par `...`. Le corpus actuel tient sur une ligne et ne change pas : le reste
  prépare des phrases plus longues.
- **Hauteur** : quatre rangées pour une ligne (trois avant), une de plus par ligne.
- **Position** : la bulle est centrée dans la sidebar, la queue vise la colonne
  de `head`. Si la queue sort du corps de la bulle, celle-ci glisse du strict
  nécessaire. La queue se retourne quand la tête est dans la moitié droite.
- **Couleurs fixes**, comme une Palette : elles ne suivent pas le thème. À
  vérifier sur fond clair et sur fond sombre.
- **Provenance du texte ignorée** : la bulle se dessine à partir d'un Cue et
  d'un texte. Aucun appel à un modèle dans ce lot.
- **Zzz** : deux Z fixes en pixels au-dessus du sprite, dans la couleur
  `textMuted`, quand la session dort. Une Bubble ou une caresse les remplace.

## Écart avec la première idée des Zzz

Ils devaient occuper la place du cœur, dans le canvas. Mesure faite, cette place
n'est pas libre : sur la plupart des corps, un motif posé là recouvre le front
ou les oreilles. Les Z prennent donc trois rangées au-dessus du sprite.

## Modules

- `core/appearance/bubble.ts` : styles, couleurs, découpe du texte, dessin.
- `core/appearance/sleep.ts` : les Z.
- `core/speech/bubble.ts` : ne garde que `MAX_TEXT`, la borne du corpus.
- `view/sprite.tsx` : `Pixels` dessine toute Frame, lettres comprises.

## Vérification

Tests purs sur les vingt espèces, tous les Stages et toutes les longueurs : la
queue tombe sur la tête, le texte est entier, rien ne sort de la sidebar.
Snapshots des vues, puis contrôle visuel sur fond clair et sombre.
