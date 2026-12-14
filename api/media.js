const media = require('../lib/media');
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','private, no-store');
  const fail = (status,error)=>res.status(status).json({error});
  try {
    if (req.method==='GET') {
      const {sermons} = await media.read();
      return res.json({ready:media.ready,sermons:sermons.filter(s=>s.visible)});
    }
    if (req.method!=='POST') return fail(405,'Method not allowed.');
    if (!media.ready) return fail(503,'Dashboard setup is incomplete. Ask the site owner to connect storage and enable staff access.');
    if (!['admin','media'].includes(await require('../lib/church').role(req.headers.authorization))) return fail(401,'Invalid staff key.');
    const state = await media.read();
    if (req.body?.action==='open') return res.json(state);
    if (req.body?.action!=='save') return fail(400,'Invalid action.');
    const conflict = () => fail(409,'Another editor has published changes. Reload and sign in again before editing.');
    if (req.body.version!==state.version) return conflict();
    let next;
    try { next=media.validate(req.body,state); }
    catch {return fail(400,'Check the dates, titles and links. Use a direct Facebook video or YouTube video URL. Up to 250 listings are supported.');}
    if (!await media.save(next)) return conflict();
    return res.json(next);
  } catch {return fail(503,'Storage unavailable. No changes confirmed. Please try again.');}
};
