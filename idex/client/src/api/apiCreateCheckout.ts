import axios from 'axios'

export const apiCreateCheckout = async (userId: number) => {
    try {
        const host = `${import.meta.env.VITE_API_URL}/stripe/create-checkout-session`;
        const res = await axios.post(host, {
            userId: userId
        });

        if (res.status === 200 && res.data.url) {
            window.location.href = res.data.url;
        }
    } catch (error) {
        console.error(`Checkout Error: ${error}`);
        throw error;
    }
}