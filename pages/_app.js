import '@/styles/styles.css';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  
  return (
  <>
    <Head>
      <title>WorkoutPlan</title>
      <meta name="description" content="Workout Plan" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="/favicon.png"/>
    </Head>
    <Component {...pageProps} />
  </>
);
}


