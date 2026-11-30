# Submitting to the Alfie Marketplace

Anyone can offer a **skill** (new abilities for Alfie) or a **character** (a VRM model) for the Marketplace.
Everything is reviewed by hand before it's listed, and the catalogue is signed, so only reviewed items ever
show up in people's Alfie.

## How it works

1. **Make it.** Skills: follow [MAKING-SKILLS.md](MAKING-SKILLS.md). Characters: a `.vrm` model that you made, or
   whose licence lets you share it.
2. **Submit it.** You need a free GitHub account. Either way works:
   - **From Alfie (easiest):** open the Marketplace and press **Upload**. Sign in with GitHub, choose your skill
     (its folder or .alfieskill) or character (.vrm), fill in the form, add pictures, and send it. Characters get a
     3D preview you can take pictures from. Alfie sends it as a pull request from your account and signs skills for
     you. Uploads are free items for now; paid items are planned.
   - **With a GitHub form:** [Submit a skill](../../issues/new?template=submit-skill.yml) or
     [Submit a character](../../issues/new?template=submit-character.yml).
3. **Review.** The curator reads the code (skills), checks the licence (characters), tries it, and may ask
   questions in the pull request or issue.
4. **Listed.** When it's accepted, it's added to the catalogue and the pull request or issue is closed with a note
   (pull requests are closed, not merged: the curator adds the item to the signed catalogue). It appears in
   everyone's Marketplace the next time they open or refresh it.

Submitting is free. Not everything is accepted; the reply says why if it isn't.

## Skills

Before you submit:

- Test it: `npx alfie-skill test <folder>` (put a few cases in `tests.json`).
- **Sign it with your own key** and keep that key for every future version:
  `npx alfie-skill keygen --out <somewhere safe>\alfie-signing-key.pem`, then
  `npx alfie-skill pack <folder> --key <that key> --out dist`. Never share or upload the key itself.
- Check the package: `npx alfie-skill inspect dist\<id>-<version>.alfieskill` shows your **maker
  fingerprint**; put it in the form.
- Ask only for the permissions it needs (`files.read`, `files.write`, `programs`, `network`) and say why in the
  form.
- Share the source code (a public repository link is best). Skills that can't be reviewed won't be listed.

GitHub doesn't accept `.alfieskill` files as attachments, so **zip the package** and attach the `.zip`.

Not accepted: anything that collects people's data without saying so, sends messages or posts on someone's
behalf without asking, mines cryptocurrency, shows ads, or tries to get around Alfie's permission checks.

## Characters

- Only characters **you made** or whose licence explicitly allows sharing (and commercial use, if the licence
  says so). Characters from games, anime or films that you don't have the rights to won't be listed, even if
  they're available elsewhere.
- Give the licence (VRoid Hub or VRM metadata settings, or a link to the terms).
- Zip the `.vrm` and attach it (GitHub attachments are limited to 25 MB; for bigger files, give a download link).
- A picture helps: a PNG or JPEG, ideally 16:9, at most 2 MB.

## Accessories

A **.glb** 3D model (everything inside one file, no compression, at most 15 MB and 60,000 triangles) worn on the head, face,
neck, back, waist or hand. In Alfie (0.35 or later): **Marketplace → Upload → An accessory**, or **Share** in a character's
wardrobe. Choose where it's worn; Alfie sizes it to each character, and the sliders beside the preview set how it sits to
begin with. Only submit models you made, or whose licence lets you share the file.

## Animations

A **.vrma** file (VRM animation), at most 10 MB and 2 minutes, for any character. In Alfie (0.34 or later): **Marketplace →
Upload → An animation**, or **Settings → Animations → Share**. Alfie checks it and shows it on your character; use that
view to take its picture.

Only submit animations you made, or whose terms let you pass the **file** on (many may be used but not shared), and say
what people may do with it. Nothing taken from a game, film or app you don't have the rights to.

## Voices and personalities

Made in Alfie 0.26 or later, in the **Characters** window:

- **A voice:** **Voice** → *own voice*: pick a service (OpenAI, Gemini or ElevenLabs), a voice, its speed and a
  speaking style ("warm, calm and a little playful"), **Listen** until it's right, then **Share this voice**. People
  who install it hear it with their own key for that service. ElevenLabs voices must come from ElevenLabs' public
  voice library, so they work for everyone.
- **A personality:** **Personality** → set it up (kind, notes, backstory, greetings and lines), then **Share this
  personality**.

Share opens the Upload page with it already chosen: add a summary (and a picture if you like) and send. Don't copy a
real person or a character you don't have the rights to, and keep it friendly: personalities that are rude, unsafe or
"jailbreaks" aren't listed.

## After you send it: My uploads

In Alfie 0.23 or later, the Marketplace window has **My uploads** (next to Upload). It shows everything you've sent and
where it stands: **In review**, **Needs changes** (with the curator's reply), **Live**, or **Not accepted** (with the
reason). **Send changes** opens the Upload form filled in from your earlier upload, pictures included: choose the file
again, change what was asked, and send. The old pull request is closed for you.

## Downloads and reviews

Once your item is live, its listing shows how many times it has been downloaded and its star rating. People who
installed it can rate it and write a review in the Marketplace (signed in with GitHub). Your numbers show in **My
uploads** too, and every review is a comment on the listing's "Reviews:" issue on this repository, so you can reply
there.

## Updates and removal

- **Update:** in My uploads, **Upload a new version** on a Live item fills the form in with the next version number;
  choose the new file and send. Or submit again with the new version (same skill id; signed with the same key).
  People who have the old one see **Update** in the Marketplace.
- **Report:** every listing in the Marketplace has **Report**; use it if something is copied, harmful or broken.
- **Remove:** open an issue asking for it to be taken down; it's removed from the catalogue (people who installed it
  keep their copy).
