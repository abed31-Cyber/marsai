import express from 'express';
<<<<<<< HEAD
import db from '../models/index.js'
import { Newsletter } = db
=======
import { Newsletter } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, dateString } from '../validation/common.js';
>>>>>>> dbf1e1e1d7135038b888ac41bfaafd02d0d7b319

const router = express.Router();

// Get newsletters
router.get('/', async function (req, res, next) {
    try {
        const newsletters = await Newsletter.findAll();
        res.json(newsletters);
    } catch (error) {
        next(error);
    }

});

// Post creat a newsletter
const newsletterSchema = z
  .object({
    email: safeEmail,
    language_pref: z.enum(['fr', 'en']),
    consent_at: dateString,
  })
  .strict();

router.post('/', validateRequest({ body: newsletterSchema }), async function (req, res, next) {
    try {

        const { email, language_pref, consent_at } = req.body;
        const newNewsletter = await Newsletter.create({ email, language_pref, consent_at });
        res.status(201).json(newNewsletter);
    } catch (error) {
        next(error);
    }

})

router.post("/email", async(req, res)=>{
    const { email } = req.body

    if(!email)
    {
        return res.status(400).json({error: "Email required"})
    }

    try {
        const [existing] = await Newsletter.findByPk({where:{email: req.params.id}})

        if(existing > 0)
        {
            return res.status(400).json("Email already registered")
        }

        await Newsletter.query("INSERT INTO newsletters (email) VALUES (?)", [email])
        res.status(400).json({message: "Email registred!"})
    } catch(err) {
        console.error(err)
        res.status(500).json({error: "Server Error"})
    }
})

export default router;
