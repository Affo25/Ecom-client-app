'use client';

import Spinner from '../component/theme2/spinner';
import { useLoading } from '../context/LoadingContext';

export default function LoadingWrapper() {
  const { isLoading, loadingMessage } = useLoading();
  
  return <Spinner loading={isLoading} />;
}