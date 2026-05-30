import { Button, TextInput, HelperText } from "flowbite-react";
import logo from '../assets/logo.png';
import { Link, useNavigate } from "react-router-dom";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { type UserSignup } from "../interfaces/Users.js";
import { apiSignup } from '../api/apiSignup.js';


const Signup = () => {
  const [userValidation, setUserValidation] = useState<boolean>(true);
  const navigate = useNavigate();

  const style = {
    card: {
      padding: '2%',
      boxShadow: 'rgba(0, 0, 0, 0.1) 0px 4px 12px',
      borderRadius: '20px',
      background: 'white'
    },
    img: {
          padding: '10%'
      },
    input: {
      background: 'white',
      color: 'black',
      border: `1px solid rgb(204, 204, 204)`,
      fontWeight: 'bold'
    },
    inputInvalid: {
      background: 'white',
      color: 'black',
      border: `1px solid red`,
      fontWeight: 'bold',
    },
    h2: {
      fontWeight: 'bold',
      fontSize: '18pt'
    },
  };
  
  const [signupData, setSignup] = useState<UserSignup>({
    username: '',
    password: '',
    email: ''
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignup({
      ...signupData,
      [name]: value
    });
  }

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    try {
      
      const user = await apiSignup(signupData);
      
      if (!user) {
        setUserValidation(false);
        
      } else {
        if (sessionStorage.getItem('goPro') === 'true') {
          sessionStorage.removeItem('goPro'); // Clean up the session storage
          window.open("https://buy.stripe.com/test_bJe4gBbiT8mc81d1AocAo02", "_blank", "noopener,noreferrer");
        } else {
          return navigate('/login');
        }
      }

    } catch (error: any) {
      console.error('Failed to Signup', error);
    }
  }

    return (
      <div className='login-container'>
      <div style={style.card} className="max-w-md w-sm">
      <Link to={'/'}>
        <img className="cursor-pointer" src={logo} alt="idex logo" style={style.img} />
      </Link> 
      <h2 style={style.h2} className="text-center text-black pb-8 pt-5">Crear cuenta</h2>
      <form onSubmit={handleSignup} className="flex max-w-md flex-col gap-4" >
        <HelperText className={ userValidation ? 'hidden' : 'block' } ><span className="font-medium text-red-500 font-bold">Usuario o correo inválido</span></HelperText>
        <div>
          <TextInput onChange={handleChange} name="username" style={userValidation ? style.input : style.inputInvalid} id="username" type="text" placeholder="Usuario" required />
        </div>
        <div>
          <TextInput onChange={handleChange} name="email" style={style.input} id="email" type="email" placeholder="Name@example.com" required />
        </div>
        <div>
          <TextInput onChange={handleChange} name="password" style={style.input} id="password" type="password" placeholder="Contraseña" required />
        </div>
        <div className="flex justify-center w-full mt-4">
          <Button size="xl" className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:bg-gradient-to-bl focus:ring-cyan-300 dark:focus:ring-cyan-800" type="submit">Registrar</Button>
        </div>
      </form>
    </div>
    </div>
    )
}

export default Signup