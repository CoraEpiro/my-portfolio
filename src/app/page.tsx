import HomeClient from './HomeClient';

const url = 'https://www.aliguliyev.com/';
const description = 'Ali Guliyev is a TUM master’s student in Mathematics in Data Science with marketing analytics experience at MediaMarktSaturn and a transport analytics portfolio.';

export const metadata = {
  description,
  alternates: { canonical: '/' },
};

const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url,
  mainEntity: {
    '@type': 'Person',
    '@id': url + '#ali-guliyev',
    name: 'Ali Guliyev',
    url,
    description,
    image: url + 'assets/profile.jpg',
    sameAs: ['https://www.linkedin.com/in/ali-guliyev-389837238/', 'https://github.com/CoraEpiro'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Catholic University of Eichstätt-Ingolstadt' },
    knowsAbout: ['Data Analytics', 'SQL', 'Python', 'BigQuery', 'Business Intelligence', 'Statistical Modelling'],
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, '\\u003c') }} />
      <HomeClient />
    </>
  );
}
