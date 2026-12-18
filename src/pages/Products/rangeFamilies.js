/**
 * Les six familles de la gamme, par secteur d'activité.
 *
 * Partagées entre la page « Notre gamme », qui y range les gammes, et la page
 * d'accueil, qui en fait des vignettes menant chacune à sa famille par
 * l'ancre `#famille-<id>`. L'image est fixe : la vignette d'accueil s'affiche
 * même si les gammes n'ont pas pu être chargées.
 */
export const FAMILIES = [
    { id: 'artisanal', label: 'Boulangerie artisanale', short: 'Artisanale', accent: 'green', image: 'te.jpg' },
    { id: 'industriel', label: 'Boulangerie industrielle', short: 'Industrielle', accent: 'navy', image: 'boulangerie-industrielle.jpg' },
    { id: 'autre', label: 'Bandes transporteuses et convoyeurs', short: 'Tout secteur', accent: 'amber', image: 'bandes-convoyeurs.jpg' },
    { id: 'feutre', label: 'Feutre industriel', short: 'Feutre', accent: 'green', image: 'feutre-indus.jpg' },
    { id: 'chocolat', label: 'Bandes de chocolaterie et biscuiterie', short: 'Chocolaterie', accent: 'steel', image: 'chocolat.jpg' },
    { id: 'service', label: 'Nos services', short: 'Services', accent: 'navy', image: 'montage.jpg' },
];

/** Ancre d'une famille sur la page « Notre gamme ». */
export const familyPath = (id) => `/gamme#famille-${id}`;

/**
 * Range les gammes dans les familles. La boulangerie artisanale se subdivise
 * en quatre sous-familles ; les autres familles reçoivent directement leurs
 * gammes.
 */
export function groupRanges(ranges) {
    const byCategory = (category) => ranges.filter((range) => range.category === category);

    // La gamme industrielle regroupe la catégorie « indus » et deux produits
    // rattachés à d'autres catégories mais commercialisés en industriel.
    const industrialRanges = ranges.filter(
        (range) =>
            range.category === 'indus' ||
            range.name === 'Tapis de laminoir' ||
            range.name === 'Bande Façonnage',
    );

    const subGroups = [
        { id: 'textile', label: 'Textiles et feutres', accent: 'green', ranges: byCategory('textile') },
        { id: 'bande', label: 'Bandes transporteuses', accent: 'amber', ranges: byCategory('bande') },
        { id: 'inox', label: 'Autres produits inox', accent: 'steel', ranges: byCategory('inox') },
        { id: 'meca', label: 'Élévateur et enfourneur', accent: 'navy', ranges: byCategory('meca') },
    ];

    const rangesOf = {
        artisanal: subGroups.flatMap((group) => group.ranges),
        industriel: industrialRanges,
        autre: byCategory('autre'),
        feutre: byCategory('feutre'),
        chocolat: byCategory('chocolat'),
        service: byCategory('service'),
    };

    const families = FAMILIES.map((family) => ({
        ...family,
        ranges: rangesOf[family.id],
        ...(family.id === 'artisanal' && { subGroups }),
    }));

    return { families, subGroups };
}
