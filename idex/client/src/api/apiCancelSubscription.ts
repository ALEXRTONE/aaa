import axios from 'axios'

export const apiCancelSubscription = async (userId: number) => {
    try {
        const host = `${import.meta.env.VITE_API_URL}/stripe/cancel-subscription`;
        const res = await axios.post(host, {
            userId: userId
        });

        if (res.status === 200) {
            window.location.reload();
        }
    } catch (error) {
        console.error(`Cancel Subscription Error: ${error}`);
        throw error;
    }
}