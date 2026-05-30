import Stripe from 'stripe';
import type { Request, Response } from 'express';
import express from 'express';
import { User } from '../../models/index.js';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// 🔹 1. Crear Stripe Customer al registrar usuario
router.post("/create-stripe-customer", async (req: Request, res: Response) => {
  const { email, userId } = req.body;

  if (!email || !userId || isNaN(parseInt(userId as string, 10))) {
    return res.status(400).json({ success: false, message: 'Missing or invalid email or userId'});
  }

  try {
    const customer = await stripe.customers.create({
      email,
      metadata: { userId },
    });


    const user = await User.update(
      { stripeCustomerId: customer.id },
      {
        where: {
          id: userId
        }
      }
    );

    if (user) {
     return res.status(200).json({ success: true });
    } else {
     return res.status(404).json({ success: false, message: 'User not found' })
    };
    
  } catch (err) {
    console.error(err);
    console.log(email, userId)
    return res.status(500).json({ error: "Error creating stripe customer" });
  }
});


// 🔹 2. Crear Checkout Session
router.post("/create-checkout-session", async (req, res) => {
  const { userId } = req.body;

  try {
    const user = await User.findOne(
      { 
        attributes: ['stripeCustomerId'],
        where: { 
          id: userId
        }
      }
    );

    if (!user) {
      res.status(404).json({ message: 'User not found' })
    } else {
      const customerId = user.stripeCustomerId

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
          {
            price: process.env.STRIPE_PRICE_ID || 'price_1T6CeHJQADrJbCcDm3V3oy35',
            quantity: 1,
          },
        ],
        success_url: `${req.headers.origin}/login`,
        cancel_url: `${req.headers.origin}`,
      });

      res.status(200).json({ url: session.url });
    };
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error creating checkout", msg: err });
  }
});


// 🔹 3. WEBHOOK (EL MÁS IMPORTANTE)
router.post("/webhook", async (req, res) => {
  const sigHeader = req.headers["stripe-signature"];
  console.log('la firma de stripe es: ', sigHeader)
  const sig = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;

  if (!sig) {
    return res.status(400).json({ error: "Missing stripe-signature header" });
  }

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_LOCAL_WEBHOOK || ''
    );

    // ✅ Cuando el pago se completa
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;

      console.log(`PAGO COMPLETADO: Customer ${customerId}, Subscription ${subscriptionId}`);

      if (!customerId || !subscriptionId) {
        console.warn("checkout.session.completed received without customer/subscription", {
          eventId: event.id,
          customerId,
          subscriptionId,
        });
        return res.status(400).json({ received: true, skipped: true, reason: "Missing customer or subscription ID" });
      }

      const [updatedRows] = await User.update(
        { 
          stripeSubscriptionId: subscriptionId, 
          membresia: 'pro'
        },
        {
          where: {
            stripeCustomerId: customerId
          }
        }
      );

      if (updatedRows === 0) {
        console.error(`ERROR: No user found with stripeCustomerId: ${customerId}`);
        return res.status(404).json({ error: "User not found for this customer ID" });
      }

      console.log(`Usuario actualizado a PRO para customer ${customerId}`);
    }

    // ❌ Cuando se cancela suscripción
    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;

      if (!subscription?.id) {
        console.warn("customer.subscription.deleted received without subscription id", {
          eventId: event.id,
        });
        return res.status(200).json({ received: true, skipped: true, reason: "Missing subscription id" });
      }

      
      const [updatedRows] = await User.update(
        { 
          membresia: 'gratis',
          stripeSubscriptionId: ''
        },
        {
          where: {
            stripeSubscriptionId: subscription.id
          }
        }
      );
      
      if (updatedRows === 0) {
        console.warn(`WARN: No user found with stripeSubscriptionId: ${subscription.id}`);
      } else {
        console.log(`SUSCRIPCIÓN CANCELADA: ${subscription.id}`);
        console.log(`Usuario actualizado a GRATIS para suscripción ${subscription.id}`);
      }
    }

    return res.json({ received: true });
  } catch (err: any) {
    console.log("Webhook signature verification failed.", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// 🔹 4. Cancelar Suscripción
router.post("/cancel-subscription", async (req: Request, res: Response) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ success: false, message: 'Missing userId' });
  }

  try {
    const user = await User.findOne({ 
      attributes: ['stripeSubscriptionId'],
      where: { id: userId }
    });

    if (!user || !user.stripeSubscriptionId) {
      return res.status(404).json({ message: 'User or subscription not found' });
    }

    const subscriptionId = user.stripeSubscriptionId;

    // Al cancelar la suscripción, Stripe procesará la cancelación
    // y emitirá automáticamente el evento 'customer.subscription.deleted' al webhook.
    const deletedSubscription = await stripe.subscriptions.cancel(subscriptionId);

    return res.status(200).json({ success: true, subscription: deletedSubscription });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: "Error canceling subscription", msg: err.message });
  }
});

export default router
