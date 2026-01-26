import express from 'express';
import { Film, Playlist } from '../models/index.js'; 
const router = express.Router();

router.post('/select/:filmid', async (req, res) => {
    try {
        const film = await Film.findByPk(req.params.id)
        await film.create(Playlist, accepted)
    }catch (error) {
        console.log(error)
        res.status(404).json({ error: error.message });
    }
})

router.post('/refuse/:filmid', async (req, res) => {
    try {
        const film = await Film.findByPk(req.params.id)
        await film.create(Playlist, rejected)
    }catch (error) {
        res.status(404).json({ error: error.message });
    }
})

router.post('/film/list', async (req, res) => {
    try {
        const film = await Film.findByPk(req.params.id)
        await film.create(Playlist, onhold)
    }catch (error) {
        res.status(404).json({ error: error.message });
    }
})


export default router;
// import comiteRouter from "..../comiteRouter.js"
