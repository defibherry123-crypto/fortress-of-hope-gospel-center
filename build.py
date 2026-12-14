"""Run python build.py to regenerate the static pages."""
from pathlib import Path
from html import escape
import os

os.chdir(Path(__file__).parent)
fb = 'https://www.facebook.com/fortressofhopegospelcentre'
videos = fb + '/videos/'
tt = 'https://www.tiktok.com/@fortress_commission'
maps = 'https://www.google.com/maps/search/?api=1&amp;query=Fortress+of+Hope+Gospel+Centre+Nwaniba+Road+Uyo'
address = 'Opposite NDLEA, Ibiaku, Nwaniba Road, Uyo'
about = 'who-we-are'
visit = about + '/what-to-expect'
faith = about + '/our-beliefs'
new, prayer, group = ['nextsteps/' + s for s in ('new','prayer','lifegroup')]
nav = [('online','Watch Live'),('media','Media'),('locations','Locations'),('giving','Give'),(about,'Who We Are'),('worship','Worship')]
tabs = [
 [(about,'Who We Are'),(visit,'What to Expect'),(faith,'Our Beliefs')],
 [('giving','Why Give?'),('giving/ways','Ways to Give'),('giving/faq','FAQ')],
 [('media','Media'),('media/messages','Messages'),('media/highlights','Church Highlights')],
 [('locations','Locations'),('uyo','Uyo'),('online','Online')],
 [('worship','Worship'),('media/highlights','Highlights'),('serve','Start Serving')],
 [('nextsteps','Next Steps'),(prayer,'Prayer'),(group,'Small Groups'),(new,'New Here?')]]
groups = [('Ways to Connect',[(new,'New Here?'),('ministries','Ministries'),('youth','Youth'),('adults','Adults'),(group,'Small Groups'),('missions','Outreach'),('serve','Start Serving'),('events','Events')]),
 ('About Us',tabs[0]+[('uyo','Service Times'),('contact','Contact Us')]),
 ('Watch & Grow',[('online','Watch Live'),('media/messages','Messages'),('media/highlights','Church Highlights'),('worship','Worship'),('nextsteps','Next Steps'),(prayer,'Ask for Prayer'),('giving','Give')])]
def logo(name):
    return f'<img class="social-logo" src="@@{name.lower()}.svg" alt="{name}" width="30" height="30">'
def link(url,label,cl=''):
    if label in ('Facebook','TikTok'):
        cl, label = 'social', logo(label)
    href = url if url.startswith('https:') else '@@'+url+('/' if url else '')
    return f'<a class="{cl}" href="{href}">{label}</a>'
def btn(url,label):
    return link(url,label,'btn')
def links(items):
    return ''.join(link(*x) for x in items)
def faq(*items):
    return ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in items)
def grid(items):
    return '<div class="grid">'+''.join(link(u,f'<strong>{logo(t) if t in ("Facebook","TikTok") else t}</strong><span>{s}</span>','card') for u,t,s in items)+'</div>'
brand = link('','<img src="@@Logo.png" alt=""><span>Fortress of Hope<small>Gospel Centre</small></span>','brand')
drawer = ''.join(f'<div><h3>{name}</h3>{links(items)}</div>' for name,items in groups)
header = f'''<header>{brand}<nav>{links(nav)}</nav><button id="menu" aria-haspopup="dialog"><i></i> Menu</button></header>
<dialog aria-label="Site menu"><div class="panel"><button aria-label="Close menu">✕</button><nav>{links(nav)}</nav>{drawer}</div></dialog>'''
footer = f'''<aside>Have a question about Fortress of Hope? {btn('contact','Contact Us')}</aside>
<footer><div>{brand}<p>{address}</p>{links([(fb,'Facebook'),(tt,'TikTok')])}</div>{drawer}</footer>'''
pages = {}
def page(slug,title,body):
    pages[slug]=(title,body)
def banner(title,text,img,actions=''):
    return f'<section class="banner" style="--photo:url(@@{img})"><div><h1>{title}</h1><p>{text}</p>{actions}</div></section>'
def section(title,body):
    return f'<section class="wrap"><h2>{title}</h2>{body}</section>'
icons = ['<path d="M3 16 11 4q1-1 1 2v9l-6 6m15-5L13 4q-1-1-1 2v9l6 6M3 15l5 4m13-4-5 4"/>',
 '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M1 20a7 7 0 0 1 14 0m-2-6a7 7 0 0 1 10 6"/>',
 '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>']
steps = '<div class="grid steps">'+''.join(link(u,f'<svg viewBox="0 0 24 24">{icon}</svg><span><strong>{t}</strong>{s}</span>','card') for icon,(u,t,s) in zip(icons,[(prayer,'Ask for Prayer','Let us pray with you.'),(group,'Join a Small Group','Meet people to grow with.'),(new,'New to Fortress?','Introduce yourself.')]))+'</div>'
nextblock = section('Find Your Next Step','<p>Whether it’s your first Sunday or you’ve been with us for years, there’s a way to connect.</p>'+steps)
page('','Fortress of Hope Gospel Centre | Uyo',f'''
<section class="hero">
<video id="scene" muted loop playsinline preload="none" poster="im2.jpg" aria-hidden="true"></video>
<div><h1>Find hope.<br>Find home.</h1><p>Welcome to Fortress of Hope Gospel Centre. Join us in Uyo for worship, the Word, and a church family that welcomes you as you are.</p></div>
<button id="playback" aria-label="Play background video">▶</button></section>
<div class="strip"><strong>Sunday at Fortress</strong><div>Join us at 7:00 AM or 9:00 AM on Nwaniba Road, Uyo.<br>{btn('uyo','See Service Times')}</div></div>
<section class="banner center" style="--photo:url(im2.jpg)"><div><img src="Logo.png" alt=""><h2>Fortress of Hope Online</h2><p>Join us from wherever you are. Watch Sunday services and catch up on messages from our pastors.</p>{btn('online','Watch Live')}</div></section>
{nextblock}
<section class="banner welcome" style="--photo:url(im4.jpg)"><div><h2>New to Fortress of Hope?</h2><p>Get to know our church, what we believe, and what to expect when you visit us in Uyo.</p>{btn(about,'Learn More About Us')}{btn('online','Watch Live')}</div></section>''')
page('nextsteps','Next Steps',nextblock)
page('locations','Locations',section('Join us in Uyo or online',f'''<div class="pair"><img src="@@im1.jpg" alt="Our Uyo auditorium"><div><h3>Uyo, Akwa Ibom</h3><p>{address}</p>{btn('uyo','Service Times & Directions')}<hr><h3>Fortress Online</h3><p>Watch our services on Facebook.</p>{btn('online','Watch Live')}</div></div>'''))
page('uyo','Uyo',banner('Uyo, Nigeria',address,'im1.jpg',btn(maps,'Get Directions'))+section('Sunday service times','<p>All times are West Africa Time (UTC+1).</p><div class="times">7:00 AM &nbsp; / &nbsp; 9:00 AM</div>'+btn(visit,'What to Expect')+btn('events','Events in Uyo'))+nextblock)
# Set this to the public video ID for each Facebook broadcast.
facebook_video_id = ''
live_url = fb + '/live/'
if facebook_video_id:
    from urllib.parse import quote
    if not facebook_video_id.isdecimal():
        raise ValueError('Expected a numeric public Facebook video ID')
    live_url = videos + facebook_video_id + '/'
    embed = 'https://www.facebook.com/plugins/video.php?show_text=false&amp;width=960&amp;href=' + quote(live_url, safe='')
    player = f'<iframe title="Fortress of Hope Sunday service" src="{embed}" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>'
else:
    player = f'''<div class="waiting"><img src="@@Logo.png" alt="">
    <h2>Join us for worship</h2>
    <p>No broadcast is scheduled in this player yet. Check our Facebook page for the latest service.</p>
    {btn(live_url,'Watch on Facebook')}</div>'''
page('online','Watch Live',f'''<section class="stream">
<h1>Fortress of Hope Online</h1>
<p>Sunday services at 7:00 AM and 9:00 AM WAT · Uyo, Nigeria</p>
<div class="screen">{player}</div>
<div class="options">{link(live_url,'Open Facebook Live')} {link(videos,'Past Services')} {link(prayer,'Ask for Prayer')}</div>
</section>'''+nextblock)
page(about,'Who We Are',banner('Who we are','We are a Bible-based Pentecostal church in Uyo. Our mission is to help people of every race and background know Jesus Christ as Saviour and grow in faith through the teaching of God’s Word, with signs and wonders.','img5.jpg',btn(faith,'Our Beliefs')+btn(visit,'What to Expect'))+section('Our vision','<p>We draw on Pentecostal and charismatic traditions to serve the whole person in today’s world.</p>'+btn('ministries','Explore Ministries'))+nextblock)
page(visit,'What to Expect',banner('Your first Sunday','Come to either service for music, prayer, and teaching from the Bible. You’re welcome to come on your own or bring someone with you.','im2.jpg',btn('uyo','Plan Your Visit'))+section('Before you come',faq(('Where do I go?',address+'.'),('Which service should I attend?','Choose the time that works for you, 7:00 AM or 9:00 AM on Sunday.'),('How can I meet people?',link(group,'Ask about a small group')+' or introduce yourself after service.'))))
page(faith,'Our Beliefs',banner('Our beliefs','We believe in Jesus Christ as Saviour. We teach the Bible so believers can grow in faith and put God’s Word into practice.','speaker10.jpg',btn('media','Explore Messages'))+section('Our Pentecostal faith','<p>Prayer, worship, and the work of the Holy Spirit are central to our life together. We believe God continues to work through signs and wonders.</p>'+btn('contact','Ask a Question')))
page('giving','Giving',banner('Why give?','Giving is one way we worship God and care for our neighbours. Thank you for supporting the work of Fortress of Hope in Uyo.','im2.jpg',btn('giving/ways','Ways to Give'))+section('Questions about giving?',btn('giving/faq','Read the FAQ')))
page('giving/ways','Ways to Give',section('Ways to give',grid([('uyo','In person','Ask the church team about giving at either Sunday service.'),(fb,'By bank transfer','Confirm current account details directly with the church before sending funds.'),('giving/faq','Giving FAQ','Read about giving safely and getting help.')])))
page('giving/faq','Giving FAQ',section('Giving questions',faq(('Can I give on this site?','This website does not process payments. '+link('giving/ways','See ways to give.')),('How do I confirm bank details?','Check with the church in person or through our '+link(fb,'Facebook page')+'. Never share your PIN or verification codes.'),('Who can help with a past gift?',link('contact','Contact the church')+' privately with your question.'))))
messages=''
for slug,title,day,img in [('triumph-of-love','The Triumph of Love',14,29),('victory-over-anxiety','Victory over Anxiety',8,2),('overcoming-fear','Overcoming Fear',1,10)]:
    route = 'media/'+slug
    date = f'{day} February 2026'
    image = f'speaker{img}.jpg'
    messages += link(route,f'<img src="@@{image}" alt=""><strong>{title}</strong>{date}','message')
    page(route,title,banner(title,date+' · Rev. Prince &amp; Dr Mrs Everlyn Amba',image,btn(videos,'Browse Facebook Videos')+btn('media/messages','All Messages'))+section('Looking for this message?',f'<p>Search the church’s Facebook videos for “{title}” or ask the church for the recording from {date}.</p>'+btn(fb,'Ask the Church')))
archive = '''<form role="search"><input type="search" aria-label="Search messages" placeholder="Search by title or date"><button class="btn">Search</button></form><p role="status"></p><div class="grid">'''+messages+'</div>'
page('media','Media',section('Search Fortress of Hope Messages',archive+btn('media/messages','View All Messages'))+section('More from Fortress',grid([('worship','Worship','Sing and pray with us.'),('media/highlights','Church Highlights','Watch moments from our services.'),('online','Online Services','Find our broadcasts.')])))
page('media/messages','Messages',section('Messages',archive+btn(videos,'Facebook Video Library')))
page('media/highlights','Church Highlights',section('Church highlights','<video controls playsinline preload="none" src="@@Site.mp4" poster="@@im4.jpg"></video><p>Moments of teaching, prayer, and worship from Fortress of Hope Gospel Centre.</p>'+btn('online','Watch Live')))
page('worship','Worship',banner('Worship with us','Every Sunday, we gather in Uyo to sing, pray, and give thanks to God.','im4.jpg',btn('media/highlights','Watch Highlights')+btn('uyo','Join Us Sunday'))+section('Get involved','<p>Interested in serving through music? Tell us about your voice or instrument.</p>'+btn('serve','Start Serving')))
ministries=[('youth','Youth','Teens build friendships as they explore the Bible together.'),('adults','Adults','Grow in faith through Bible study, mentoring, and support groups.'),(group,'Small Groups','Meet weekly for prayer, study, and fellowship.'),('missions','Outreach','Serve our neighbours through local projects and missions.'),('serve','Start Serving','Tell us what you enjoy doing and when you can help.'),(new,'New Here?','Get to know the church and meet our community.')]
page('ministries','Ministries',section('Ministries',grid(ministries)))
for route,title,desc in ministries+[(prayer,'Ask for Prayer','We would love to pray with you. Send a private message to the church or speak to us after a Sunday service.')]:
    prompt={prayer:'Share only what you feel comfortable sharing. You can simply ask for prayer without giving personal details.',new:'Let us know if you’re planning a visit or would like to attend the next new members class.',group:'Tell us which part of Uyo you live in and what days work best for you. Ask about a group near you.', 'missions':'Ask about upcoming community projects and how to volunteer.', 'serve':'Send the team your interests and availability to find out where help is needed.'}.get(route,'Ask the church for the next meeting time and how to take part.')
    page(route,title,banner(title,desc,'im2.jpg' if route!=prayer else 'im4.jpg',btn('uyo','Visit in Person'))+section('Connect with us','<p>'+prompt+'</p>'+btn(fb,'Contact Us on Facebook')+btn('ministries','All Ministries')))
page('events','Events',section('Life at Fortress','<p>Check our Facebook page for upcoming dates and registration details.</p>'+faq(('Convention','Gather for worship, prayer, and encouragement.'),('Family Sunday Picnic','Join the church family for food and games after service.'),('New Members Class','Learn our story, beliefs, and ways to serve. '+link(new,'Introduce yourself.')),('Maturity Class','Ask about class times and enrolment.'))+btn(fb,'Church Updates')))
page('contact','Contact Us',section('How can we help?',grid([(prayer,'Prayer','Ask for prayer.'),('uyo','Visit in person',address),('giving/faq','Giving','Get help with giving.'),('events','Events','Explore classes and gatherings.'),(fb,'Facebook','Message the church directly.'),(tt,'TikTok','Follow Fortress Commission.')])))

for slug,(title,body) in pages.items():
    sub=''
    for items in tabs:
        if slug in [u for u,_ in items] or (slug.startswith('media/') and slug!='media/highlights'):
            sub='<nav class="tabs">'+links(items)+'</nav>'
            break
    root='../'*len(Path(slug).parts) or './'
    html=f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}{' | Fortress of Hope Gospel Centre' if slug else ''}</title>
<link rel="stylesheet" href="@@styles.css">
<script defer src="@@app.js"></script></head>
<body>{header}{sub}
<main>{body}</main>
{footer}</body></html>'''
    if slug:
        html=html.replace(f'href="@@{slug}/"',f'aria-current="page" href="@@{slug}/"')
    Path(slug).mkdir(exist_ok=True,parents=True)
    (Path(slug)/'index.html').write_text(html.replace('@@',root).replace('><','>\n<'))
print(len(pages),'pages')
