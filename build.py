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
 [('nextsteps','Next Steps'),('devotionals','Daily Devotional'),(prayer,'Prayer'),(group,'Small Groups'),(new,'New Here?')]]
groups = [('Ways to Connect',[(new,'New Here?'),('ministries','Ministries'),('youth','Youth'),('adults','Adults'),(group,'Small Groups'),('missions','Outreach'),('serve','Start Serving'),('events','Events'),('gallery','Gallery'),('testimonies','Testimonies')]),
 ('About Us',tabs[0]+[('uyo','Service Times'),('contact','Contact Us'),('pastors','Meet Our Lead Mentor')]),
 ('Watch & Grow',[('online','Watch Live'),('media/messages','Messages'),('media/highlights','Church Highlights'),('worship','Worship'),('nextsteps','Next Steps'),('devotionals','Daily Devotional'),(prayer,'Ask for Prayer'),('giving','Give')])]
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
theme = 'GREATER GLORY'
theme_year = 2026
midweek = 'Communion and Anointing Service'
schedule = f'Sundays at 7:00 AM and 9:00 AM<br>{midweek} every Wednesday at 5:00 PM'
page('','Fortress of Hope Gospel Centre | Uyo',f'''
<section class="hero">
<video id="scene" muted loop playsinline preload="none" poster="im2.jpg" aria-hidden="true"></video>
<div><span class="year-theme">{theme_year} theme · {theme}</span><h1>Find hope.<br>Find home.</h1><p>Welcome to Fortress of Hope Gospel Centre. Join us in Uyo for worship, the Word, and a church family that welcomes you as you are.</p>{btn('events','Upcoming Events')}{btn('media','Watch Messages')}</div>
<button id="playback" aria-label="Play background video">▶</button></section>
<div class="strip"><strong>Worship in Uyo</strong><div>{schedule} WAT<br>{btn('uyo','See Service Times')}</div></div>
<section class="banner center" style="--photo:url(im2.jpg)"><div><img src="Logo.png" alt=""><h2>Fortress of Hope Online</h2><p>Join us from wherever you are. Watch services and catch up on messages from our pastors.</p>{btn('online','Watch Live')}</div></section>
{nextblock}
<section class="banner welcome" style="--photo:url(im4.jpg)"><div><h2>New to Fortress of Hope?</h2><p>Get to know our church, what we believe, and what to expect when you visit us in Uyo.</p>{btn(about,'Learn More About Us')}{btn('online','Watch Live')}</div></section>''')
page('nextsteps','Next Steps',nextblock)
page('locations','Locations',section('Join us in Uyo or online',f'''<div class="pair"><img src="@@im1.jpg" alt="Our Uyo auditorium"><div><h3>Uyo, Akwa Ibom</h3><p>{address}</p><p>{schedule} WAT</p>{btn('uyo','Service Times & Directions')}<hr><h3>Fortress Online</h3><p>Watch our services on Facebook.</p>{btn('online','Watch Live')}</div></div>'''))
page('uyo','Uyo',banner('Uyo, Nigeria',address,'im1.jpg',btn(maps,'Get Directions'))+section('Weekly service times',f'<p>All times are West Africa Time (UTC+1).</p><h3>Sunday services</h3><div class="times">7:00 AM &amp; 9:00 AM</div><h3>Midweek {midweek}</h3><div class="times">Wednesdays at 5:00 PM</div>'+btn(visit,'What to Expect')+btn('events','Events in Uyo'))+nextblock)
youtube = 'https://www.youtube.com/@rev.princeamba1506'
live_url = fb + '/live/'
player = '''<div class="waiting"><img src="@@Logo.png" alt="">
<h2>Join us for worship</h2>
<p id="service-time">Watch our broadcast here when we’re live on YouTube.</p>
<button class="btn" id="watch" hidden>Open YouTube player</button>
<noscript>Use the links below to watch.</noscript></div>'''
page('online','Watch Live',f'''<section class="stream">
<h1>Fortress of Hope Online</h1>
<p>{schedule} WAT · Uyo, Nigeria</p>
<div class="screen">{player}</div>
<div class="options">{link(youtube+'/live','YouTube Live')} {link(live_url,'Facebook Live')} {link(videos,'Past Services')} {link(prayer,'Ask for Prayer')}</div>
</section>'''+nextblock)
core_values = [
    'Fear of God', 'Integrity', 'Excellence', 'Teamwork', 'Soul-winning', 'Discipleship',
    'Compassion', 'Marital Sanctity', 'Community Impact', 'Fellowship', 'Dedicated Leadership', 'Followership'
]
identity = """
<div class="identity" id="vision">
<section><h2>Our vision</h2>
<p>Building a Bible-based Ministry with Strong Pentecostal and Charismatic Traditions that will minister to the totality of Man in the Contemporary World.</p></section>
<section id="mission"><h2>Our mission</h2>
<p>Bringing people of different Ethnic Backgrounds and Races to the knowledge of Jesus Christ as Savior and the establishment of the Believer in the Faith through the Teaching of the Word of God with Signs and Wonders.</p></section>
</div>
<section id="core-values"><h2>Our core values</h2><ol>
""" + ''.join(f'<li>{value}</li>' for value in core_values) + '</ol></section>'
page(about,'Who We Are',banner('Who we are','We are a Bible-based Pentecostal church in Uyo.','img5.jpg',btn(faith,'Our Beliefs')+btn(visit,'What to Expect'))+identity+f'<section class="wrap annual-theme"><span class="year-theme">Our theme for {theme_year}</span><h2>{theme}</h2>'+btn('ministries','Explore Ministries')+'</section>'+nextblock)
page(visit,'What to Expect',banner('Your first visit','Join us for music, prayer, and teaching from the Bible. You’re welcome to come on your own or bring someone with you.','im2.jpg',btn('uyo','Plan Your Visit'))+section('Before you come',faq(('Where do I go?',address+'.'),('Which service should I attend?',f'Join us on Sundays at 7:00 AM or 9:00 AM, or come to our {midweek} every Wednesday at 5:00 PM.'),('How can I meet people?',link(group,'Ask about a small group')+' or introduce yourself after service.'))))
page(faith,'Our Beliefs',banner('Our beliefs','We believe in Jesus Christ as Saviour. We teach the Bible so believers can grow in faith and put God’s Word into practice.','im1.jpg',btn('media','Explore Messages'))+section('Our Pentecostal faith','<p>Prayer, worship, and the work of the Holy Spirit are central to our life together. We believe God continues to work through signs and wonders.</p>'+btn('contact','Ask a Question')))
page('giving','Giving',banner('Why give?','Giving is one way we worship God and care for our neighbours. Thank you for supporting the work of Fortress of Hope in Uyo.','im2.jpg',btn('giving/ways','Ways to Give'))+section('Questions about giving?',btn('giving/faq','Read the FAQ')))
page('giving/ways','Ways to Give',section('Ways to give',grid([('uyo','In person','Ask the church team about giving at either Sunday service.'),(fb,'By bank transfer','Confirm current account details directly with the church before sending funds.'),('giving/faq','Giving FAQ','Read about giving safely and getting help.')])))
page('giving/faq','Giving FAQ',section('Giving questions',faq(('Can I give on this site?','Use the giving options currently available. '+link('giving/ways','See ways to give.')),('How do I confirm bank details?','Check with the church in person or through our '+link(fb,'Facebook page')+'. Never share your PIN or verification codes.'),('Who can help with a past gift?',link('contact','Contact the church')+' privately with your question.'))))
messages=''
for slug,title,day,img in [('triumph-of-love','The Triumph of Love',14,29),('victory-over-anxiety','Victory over Anxiety',8,2),('overcoming-fear','Overcoming Fear',1,10)]:
    route = 'media/'+slug
    date = f'{day} February 2026'
    image = {2:'photos/prince.jpg',10:'photos/evelyn.jpg',29:'photos/together.jpg'}[img]
    messages += link(route,f'<img src="@@{image}" alt=""><strong>{title}</strong>{date}','message')
    page(route,title,banner(title,date+' · Rev. Prince &amp; Dr Mrs Evelyn Amba',image,btn(videos,'Browse Facebook Videos')+btn('media/messages','All Messages'))+section('Looking for this message?',f'<p>Search the church’s Facebook videos for “{title}” or ask the church for the recording from {date}.</p>'+btn(fb,'Ask the Church')))
archive = '''<form role="search"><input type="search" aria-label="Search messages" placeholder="Search by title or date"><button class="btn">Search</button></form><p role="status"></p><div class="grid">'''+messages+'</div>'
page('media','Media',section('Search Fortress of Hope Messages',archive+btn('media/messages','View All Messages'))+section('More from Fortress',grid([('worship','Worship','Sing and pray with us.'),('media/highlights','Church Highlights','Watch moments from our services.'),('online','Online Services','Find our broadcasts.')])))
page('media/messages','Messages',section('Messages',archive+btn(videos,'Facebook Video Library')))
page('media/highlights','Church Highlights',section('Church highlights','<video controls playsinline preload="none" src="@@Site.mp4" poster="@@im4.jpg"></video><p>Moments of teaching, prayer, and worship from Fortress of Hope Gospel Centre.</p>'+btn('online','Watch Live')))
page('worship','Worship',banner('Worship with us',f'We worship together on Sundays at 7:00 AM and 9:00 AM. Join us for our {midweek} every Wednesday at 5:00 PM.','im4.jpg',btn('media/highlights','Watch Highlights')+btn('uyo','Service Times'))+section('Get involved','<p>Interested in serving through music? Tell us about your voice or instrument.</p>'+btn('serve','Start Serving')))
ministries=[('youth','Youth','Teens build friendships as they explore the Bible together.'),('adults','Adults','Grow in faith through Bible study, mentoring, and support groups.'),(group,'Small Groups','Meet weekly for prayer, study, and fellowship.'),('missions','Outreach','Serve our neighbours through local projects and missions.'),('serve','Start Serving','Tell us what you enjoy doing and when you can help.'),(new,'New Here?','Get to know the church and meet our community.')]
page('ministries','Ministries',section('Ministries',grid(ministries)))
for route,title,desc in ministries+[(prayer,'Ask for Prayer','We would love to pray with you. Send a private message to the church or speak to us after a Sunday service.')]:
    prompt={prayer:'Share only what you feel comfortable sharing. You can simply ask for prayer without giving personal details.',new:'Let us know if you’re planning a visit or would like to attend the next new members class.',group:'Tell us which part of Uyo you live in and what days work best for you. Ask about a group near you.', 'missions':'Ask about upcoming community projects and how to volunteer.', 'serve':'Send the team your interests and availability to find out where help is needed.'}.get(route,'Ask the church for the next meeting time and how to take part.')
    page(route,title,banner(title,desc,'im2.jpg' if route!=prayer else 'im4.jpg',btn('uyo','Visit in Person'))+section('Connect with us','<p>'+prompt+'</p>'+btn(fb,'Contact Us on Facebook')+btn('ministries','All Ministries')))
page('contact','Contact Us',section('How can we help?',grid([(prayer,'Prayer','Ask for prayer.'),('uyo','Visit in person',address),('giving/faq','Giving','Get help with giving.'),('events','Events','Explore classes and gatherings.'),(fb,'Facebook','Message the church directly.'),(tt,'TikTok','Follow Fortress Commission.')])))

eventblock = """<section class="wrap programme"><div class="eyeline">Gather with us</div><h2>What’s happening at Fortress</h2>
<div id="events-list" class="programme-list">
<article><h3>Christmas Carol</h3><p>Wednesday 16 December 2026 · 5:00 pm WAT</p></article>
<article><h3>Cross Over Service</h3><p>Thursday 31 December 2026 · 9:00 pm WAT</p></article>
</div>"""+btn('uyo','Get directions')+btn('events','All events')+'</section>'
portraits = """<section class="wrap"><div class="eyeline">Meet Our Lead Mentor</div><h2>Rev. Prince &amp; Dr Mrs Evelyn Amba</h2>
<div class="leaders"><article><img data-portrait="0" src="/photos/prince.jpg" alt="Rev. Prince Amba"><h3>Rev. Prince Amba</h3><p>Explore Rev. Prince’s teaching ministry and watch messages from Fortress of Hope in Uyo.</p>"""+btn(youtube,'Visit YouTube')+"""</article><article><img data-portrait="1" src="/photos/evelyn.jpg" alt="Dr Mrs Evelyn Amba"><h3>Dr Mrs Evelyn Amba</h3><p>Join Dr Mrs Evelyn in prayer and worship with the Fortress of Hope church family.</p>"""+btn(prayer,'Ask for Prayer')+'</article></div></section>'
page('pastors','Meet Our Lead Mentor',portraits+nextblock)
page('gallery','Church Gallery',section('Life at Fortress','''<p>Worship, prayer and fellowship in Uyo.</p><div id="gallery" class="pictures"></div>''')+section('Service highlights','<video controls playsinline preload="none" poster="/im4.jpg" src="/Site.mp4"></video>'))
page('devotionals','Daily Devotional',section('Today’s devotional','<article id="reading"></article>'+btn('media','Explore messages')))
page('testimonies','Testimonies',section('Stories of faith','<div id="stories"><p>How has God been at work in your life? Share your story with the pastoral team.</p></div>'+btn(fb,'Contact the church')))
page('events','Events',eventblock.replace(btn('events','All events'),'')+section('Weekly worship',f'<p>{schedule} WAT</p><p>{address}</p>'+btn('online','Watch Live')))
def extend(slug,extra):
    title,body=pages[slug]
    page(slug,title,body+extra)
for route,kind,label in [('contact','Message','Write to the pastor'),(prayer,'Prayer','Send a prayer request'),(new,'Membership','Register your interest in membership'),('testimonies','Testimony','Send a testimony for review')]:
    optional = '<span>Optional</span>' if kind=='Prayer' else ''
    required = '' if optional else 'required'
    question={'Message':'Your message','Prayer':'How can we pray for you?', 'Membership':'How can we help you get connected?', 'Testimony':'Share your testimony'}[kind]
    form=f'''<form class="stack" data-request="{kind}" hidden method="post">
    <div class="identity"><label>Name {optional}<input name="name" autocomplete="name" maxlength="80" {required}></label>
    <label>Email or phone {optional}<input name="contact" maxlength="150" {required}></label></div>
    <label>{question}<textarea name="message" rows="5" maxlength="1800" required></textarea></label>
    <label class="permission"><input type="checkbox" name="consent" required><span>I agree to share this message privately with the pastoral team and administrators for follow-up. They keep it for up to 30 days and need my permission to publish it.</span></label>
    <button class="btn">Send privately</button><p role="status"></p></form>'''
    if kind=='Message':
        form=form.replace('<div class="identity">','<label>How can the pastor help?<select name="topic"><option value="Message">Send a message</option><option value="Appointment">Request a meeting</option><option value="Counselling">Request counselling</option></select></label><div class="identity">').replace('the pastoral team and administrators','the pastor').replace('They keep it','The church keeps it')
        pages[route]=(pages[route][0],pages[route][1].replace('<div class="grid">','<a class="btn" href="#pastor-message">Write to the pastor</a><div class="grid">'))
        extend(route,section(label,form+'<p class="fallback">To arrange a conversation, please speak with the pastor after Sunday service.</p>'))
        pages[route]=(pages[route][0],pages[route][1].replace('<h2>Write to the pastor','<h2 id="pastor-message">Write to the pastor'))
    elif kind=='Prayer':
        page(route,label,f'''<section class="prayer-page"><div class="prayer-panel">
        <div class="prayer-art"><div><p>“Pray one for another.”</p><span>James 5:16 · KJV</span></div></div>
        <div class="prayer-body"><div class="eyeline">Prayer &amp; care</div><h1>Let us pray with you.</h1>
        <p>Share as much or as little as you feel comfortable with. A simple “Please pray for me” is enough.</p>
        {form}<div class="fallback">
        <div><h2>Send a private message</h2><p>Open our church’s Facebook page and choose Message to send your request privately.</p>{btn(fb,'Open Facebook ↗')}</div>
        <div><h2>Pray with us in person</h2><p>Speak with the pastoral team after either Sunday service in Uyo, at 7:00 am or 9:00 am.</p>{link('uyo','Service times and directions →')}</div></div>
        </div></div></section>''')
    else:
        extend(route,section(label,form+'<p class="fallback">Please speak to the church team at a Sunday service for personal follow-up.</p>'))
extend('giving/ways',section('Tithes, offerings and special gifts','''<p id="bank"></p><p class="gift-note">Please confirm transfer details with the church before giving.</p>
<form class="stack" id="gift" hidden method="post">
<label>Gift type<select name="category"><option>Tithe</option><option>Offering</option><option>Special donation</option></select></label>
<label>Amount in naira<input name="naira" required type="number" min="100" max="10000000" step="1"></label>
<label>Email for receipt<input type="email" name="email" required></label><button class="btn">Continue to Paystack</button></form>
<div role="status" id="receipt"></div>'''))
extend(about,portraits)
extend('',section('Explore Fortress',grid([('pastors','Meet Our Lead Mentor','Rev. Prince and Dr Mrs Evelyn Amba.'),('gallery','Church gallery','See our church family in worship.'),('devotionals','Daily devotional','Take a moment to read and pray.')])))

pages['']=(pages[''][0],pages[''][1].replace('<section class="banner center"',eventblock+'<section class="banner center"'))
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
<meta name="description" content="{escape(title)} · Fortress of Hope Gospel Centre, Ibiaku, Nwaniba Road, Uyo. Join us on Sundays at 7 am and 9 am and Wednesdays at 5 pm WAT.">
<link rel="canonical" href="https://fortress-of-hope-gospel-center.vercel.app/{slug+'/' if slug else ''}">
<meta property="og:title" content="{escape(title)}"><meta property="og:image" content="https://fortress-of-hope-gospel-center.vercel.app/photos/together.jpg">
<script defer src="@@app.js"></script><script defer src="@@church.js"></script></head>
<body>{header}{sub}
<main>{body}</main>
{footer}</body></html>'''
    if slug:
        html=html.replace(f'href="@@{slug}/"',f'aria-current="page" href="@@{slug}/"')
    Path(slug).mkdir(exist_ok=True,parents=True)
    (Path(slug)/'index.html').write_text(html.replace('@@',root).replace('><','>\n<'))
print(len(pages),'pages')

base='https://fortress-of-hope-gospel-center.vercel.app/'
Path('sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+base+(slug+'/' if slug else '')+'</loc></url>' for slug in pages)+'</urlset>')
Path('robots.txt').write_text('User-agent: *\nAllow: /\nDisallow: /dashboard/\nDisallow: /api/\nSitemap: '+base+'sitemap.xml\n')

# Keep the two sign-in pages separate and reuse the publishing controls.
portal = Path('dashboard/index.html').read_text()
portal = (portal.replace('href="team.css"','href="/dashboard/team.css"')
          .replace('src="team.js"','src="/dashboard/team.js"')
          .replace('<body>', '<body class="pastor">')
          .replace('Media team', 'Pastor’s office')
          .replace('Staff access key','Pastor’s private key')
          .replace('Sign in to manage the livestream and sermon library.', 'Sign in to read private requests, manage church activities and oversee the media team.')
          .replace('Church dashboard','Pastor’s office')
          .replace('<div class="switches">','''<div class="switches"><button data-pane="overview">Overview</button>''')
          .replace('<div id="site" hidden>', '''<div id="overview" hidden>
<div class="office-hero"><div><p>FORTRESS OF HOPE · UYO</p><h2>Welcome, Pastor.</h2><p id="officeDate"></p></div></div>
<div class="totals"><button data-filter="New">New requests<strong id="newCount">—</strong></button>
<button data-filter="Prayer">Prayer requests<strong id="prayerCount">—</strong></button>
<button data-filter="Follow up">Follow up<strong id="followCount">—</strong></button></div>
<section><h2>Recent messages</h2><div id="recent"></div><button id="allNotes">Open private inbox →</button></section>
<section><h2>Upcoming events</h2><div id="calendar"></div><button id="activities">Manage website &amp; events →</button></section>
<section><h2>Church activity</h2><p id="summary"></p><button id="broadcast">Manage livestream &amp; sermons →</button></section>
</div><div id="site" hidden>''')
          .replace('<h2>Staff access</h2>', '<h2>Staff access</h2><p>Media editors manage public content. Pastoral care staff can handle prayer requests, membership enquiries and testimonies. Direct messages, appointments and counselling requests stay in your office. Keys issued here can be revoked below. Existing hosting keys must be rotated in Vercel.</p>'))
Path('pastor').mkdir(exist_ok=True)
Path('pastor/index.html').write_text(portal)
