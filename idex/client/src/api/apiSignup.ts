import axios from 'axios'
import type { UserSignup } from '../interfaces/Users';

interface ISign {
  id: number
  username: string
  email: string
  membresia: string
}

export const apiSignup = async (signup: UserSignup): Promise<ISign | undefined>  => {
    try {
      const host = `${import.meta.env.VITE_API_URL}/signup-api/users`;
      const response = await axios.post(host, {
          username: signup.username,
          password: signup.password,
          email: signup.email,
        });

        
        if (response.status == 400 || response.status != 201) {
          throw new Error(`User information not saved, check network tab!`);
        }

      if (response.status == 201) {
        const hostStripeCustomer = "https://localhost:3001/stripe/create-stripe-customer"
        await axios.post(hostStripeCustomer, {
            email: response.data.email,
            userId: response.data.id
          });
      }
        
      return response.data;
    } catch (error) {
      console.error(`Signup failed: ${error}`);
    }
}