import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api/api';
import AppContext from '../../context/AppContext';
import artem from '/data/artem-data';
import { familyPath } from '../Products/rangeFamilies';

/**
 * Briques de la page d'accueil.
 *
 * Elles ont d'abord servi à composer plusieurs propositions de page d'accueil
 * à partir des mêmes éléments ; seule la proposition retenue subsiste, mais le
 * découpage est conservé : il garde `Home.jsx` lisible, et ces blocs — l'icône,
 * l'en-tête de section, la vignette de famille, le bloc de contact — sont employés à plusieurs endroits de la page.
 */

/** Jeu d'icônes maison : même grille, même épaisseur de trait partout. */
const ICON_PATHS = {
    arrow: 'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3',
    chevronDown: 'm19.5 8.25-7.5 7.5-7.5-7.5',
    phone: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293a.75.75 0 0 1-.83.286 12.035 12.035 0 0 1-7.143-7.143.75.75 0 0 1 .286-.83l1.293-.97c.363-.271.527-.734.417-1.173L6.826 3.11A1.125 1.125 0 0 0 5.735 2.25H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z',
    mail: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75',
    pin: 'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z',
    clock: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    search: 'm21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z',
    tool: 'M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26',
    check: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    doc: 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m5.231 13.481L15 17.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v16.5c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z',
    factory: 'M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z',
};

export function Icon({ name, className = '' }) {
    return (
        <svg className={`hr-icon ${className}`.trim()} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            <path d={ICON_PATHS[name]} />
        </svg>
    );
}

/**
 * Charge la gamme une seule fois et la partage via le contexte,
 * pour qu'un changement de proposition ne relance pas la requête.
 */
export function useRanges() {
    const { ranges, setRanges } = useContext(AppContext);
    const [loaded, setLoaded] = useState(Boolean(ranges?.length));

    useEffect(() => {
        if (ranges?.length) {
            setLoaded(true);
            return;
        }
        API.range.getRanges()
            .then((res) => setRanges(res.data.ranges))
            .catch((err) => console.error(err))
            .finally(() => setLoaded(true));
    }, []);

    return { ranges: ranges || [], loaded };
}

export const ACCOUNT_BENEFITS = [
    { icon: 'search', title: 'Le prix en un instant', body: 'Recherchez une référence et obtenez son tarif immédiatement, sans attendre un retour de notre part.' },
    { icon: 'tool', title: 'Des outils de définition', body: 'Déterminez vous-même la pièce dont vous avez besoin à partir des cotes relevées sur votre machine.' },
    { icon: 'check', title: 'La commande en autonomie', body: 'Transformez un devis en commande au moment où vous le décidez, sans repasser par nous.' },
    { icon: 'doc', title: 'Vos devis conservés', body: 'Retrouvez l’historique complet de vos demandes et recommandez une pièce en deux clics.' },
];

/** En-tête de section, centré, avec une variante claire sur fond sombre. */
export function SectionHead({ title, children, light = false, align = 'center' }) {
    return (
        <header className={`hr-section-head${light ? ' hr-section-head--light' : ''}${align === 'left' ? ' hr-section-head--left' : ''}`}>
            <h2>{title}</h2>
            {children && <p>{children}</p>}
        </header>
    );
}

/** Vignette photo d'une famille, menant à sa section de la page « Notre gamme ». */
export function FamilyCard({ family }) {
    return (
        <li>
            <Link className="hr-range-card" to={familyPath(family.id)}>
                <img
                    src={`/images/products/${family.image}`}
                    alt={`${family.label} ARTEM`}
                    loading="lazy"
                    width="420"
                    height="280"
                />
                <span className="hr-range-card-name">
                    {family.label}
                    <Icon name="arrow" />
                </span>
            </Link>
        </li>
    );
}

/** Bloc de contact, en clôture de la page. */
export function ContactBlock() {
    return (
        <section className="hr-contact">
            <h2>Nous contacter</h2>
            <p className="hr-contact-lead">
                Un doute sur une matière, une référence ou bien une machine&nbsp;? Nous
                sommes joignables par mail ou par téléphone, et vous pouvez aussi venir sur
                place aux horaires d’ouverture pour tout renseignement.
            </p>
            <ul className="hr-contact-list">
                <li>
                    <Icon name="phone" />
                    <a href={`tel:${artem.tel.replace(/\s/g, '')}`}>{artem.tel}</a>
                </li>
                <li>
                    <Icon name="mail" />
                    <a href={`mailto:${artem.email}`}>{artem.email}</a>
                </li>
                <li>
                    <Icon name="clock" />
                    <span>Du lundi au vendredi, 9h–13h et 14h–18h</span>
                </li>
                <li>
                    <Icon name="pin" />
                    <span>{artem.adress}, {artem.postalCode} {artem.city}</span>
                </li>
            </ul>
        </section>
    );
}

export { artem };
