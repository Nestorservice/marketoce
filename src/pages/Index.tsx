import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

const Index = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.replace('Home');
  }, [navigation]);

  return null;
};

export default Index;