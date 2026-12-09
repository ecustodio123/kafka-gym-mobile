import { useContext } from 'react';
import { CompleteWelcome, Welcome } from '../src/welcome';

export default function WelcomeScreen() {
  const complete = useContext(CompleteWelcome);
  if (!complete) throw new Error('La bienvenida debe abrirse desde el navegador principal.');
  return <Welcome onFinish={complete} />;
}
