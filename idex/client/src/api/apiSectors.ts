import axios from 'axios'
import auth from '../utils/auth'
import type {  Sector } from '../interfaces/Commodities' 


export const apiSectors = async (): Promise< Sector[] | undefined > => {
    try {
        const host = `${import.meta.env.VITE_API_URL}/api/sectors`;
        const res = await axios.get(host, {
            headers: {
                Authorization: `Bearer ${auth.getToken()}`}
        });
        const commodities: Sector[] = res.data

        if (!commodities) {
            console.log('La lista de commodities está vacía');
        }

        return commodities
    } catch (error) {
        console.error(`Database Error: ${error}`);
    }
}