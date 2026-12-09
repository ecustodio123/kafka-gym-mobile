import { router } from 'expo-router';
import { Welcome } from '../src/welcome';

export default function GuideScreen() {
  return <Welcome replay onFinish={() => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  }} />;
}
