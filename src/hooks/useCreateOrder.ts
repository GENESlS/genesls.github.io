import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import type { LoadCart } from '../types';
import { mockApi } from '../services/mockApi';

export function useCreateOrder(loadCart: LoadCart) {
    const navigate = useNavigate();

    return useCallback(async () => {
        await mockApi.createOrder();
        await loadCart();
        navigate('/orders');
    }, [loadCart, navigate]);
}
