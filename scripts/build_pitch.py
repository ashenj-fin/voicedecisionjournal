"""Generate the submission PDF with extractable text. No rasterized text."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/voicedecisionjournal-pitch.pdf'
OUT.parent.mkdir(parents=True,exist_ok=True)
W,H=960,540
c=canvas.Canvas(str(OUT),pagesize=(W,H))
c.setTitle('VoiceDecisionJournal | Remember why you decided')
c.setAuthor('VoiceDecisionJournal')
ink='#243A31';muted='#607265';green='#234D3C';cream='#F5F3ED';orange='#AD5131'

def text(value,x,y,width=820,size=20,color=ink,font='Helvetica',leading=None):
    p=Paragraph(value,ParagraphStyle('body',fontName=font,fontSize=size,leading=leading or size*1.42,textColor=HexColor(color)))
    _,height=p.wrap(width,H)
    p.drawOn(c,x,y-height)
    return y-height

def page(n,kicker,title):
    c.setFillColor(HexColor(cream));c.rect(0,0,W,H,fill=1,stroke=0)
    text('VOICEDECISIONJOURNAL',54,505,size=10,color=green,font='Helvetica-Bold')
    text(kicker.upper(),54,456,size=11,color=orange,font='Helvetica-Bold')
    y=text(title,54,420,size=39,font='Times-Roman',leading=44)
    c.setStrokeColor(HexColor('#D7DED1'));c.line(54,45,906,45)
    text('BUILD FOR BHARAT  /  EVERYDAY ACCESS FOR ALL',54,31,size=9,color=muted)
    text(f'{n:02d} / 06',860,31,width=80,size=9,color=muted)
    return y-27

y=page(1,'The problem','Remember why you decided')
y=text('Order history records the transaction.<br/>It rarely records the reason before the outcome.',54,y,size=26,font='Times-Roman')-23
y=text('For Indian traders and investors, reasoning can disappear between a price alert, a loss and the next decision. A decision to wait may leave no transaction at all.',54,y,size=20)-20
text('VoiceDecisionJournal captures a spoken decision, preserves the confirmed words, and brings them back beside what happened later.',54,y,size=20,color=green)
c.showPage()
y=page(2,'The users and why voice','A few words while the reason is fresh')
y=text('<b>Arjun - prop trader, Hyderabad</b><br/>Telugu-accented English, Hindi and Telugu. After a loss: “I want to win it back. Start a ten-minute break.” He wants to check what happened after that intention.',54,y,size=19)-23
y=text('<b>Meera - investor, Pune</b><br/>Marathi-accented English and Hindi-English. “I will wait for the results. I want to see whether sales recover.” She wants to remember why waiting made sense.',54,y,size=19)-23
text('Fictional examples. The hypothesis: speaking reduces the effort of keeping a reason while attention is on the decision. It still needs validation with real users.',54,y,size=17,color=muted)
c.showPage()
y=page(3,'The working prototype','Speak. Confirm. Return to your own words.')
y=text('<b>1. Capture</b> - Real microphone input, editable transcript, optional photo context.<br/><b>2. Confirm</b> - Check decision, reason and optional break. Save once.<br/><b>3. Review</b> - Retrieve the original wording; append a later reflection.',54,y,size=20)-22
y=text('Arjun: a 10:02 decision and 10:05 trade opening mean three minutes waited. Against a ten-minute break, the entry is seven minutes early.',54,y,size=20,color=green)-18
text('Meera: “Why did I wait?” returns what she actually saved. The prototype also accepts the visitor\'s own decision. No account, broker connection or investment recommendation.',54,y,size=18,color=muted)
c.showPage()
y=page(4,'Addressable audience','A large backdrop; a deliberately small start')
y=text('<b>110 million</b> unique registered NSE investors as of 20 January 2025. This is a historical market backdrop, not the number who need our product or a prop-trader count.',54,y,size=21)-18
y=text('<b>Initial niche:</b> people already trying to journal decisions, who prefer speaking Hindi-English or Telugu-English. Actual demand and willingness to pay are unmeasured.',54,y,size=19)-18
y=text('<b>Illustrative opportunity:</b> 0.05% of that investor base would be 55,000 users. The percentage is an assumption, not a forecast. First validate with 50 participants; expansion target: 1,000 users only if repeat use supports it.',54,y,size=18)-17
text('Source: NSE press release, 22 January 2025. nsearchives.nseindia.com/web/sites/default/files/2025-01/PR_cc_22012025_0.pdf',54,y,size=10,color=muted)
c.linkURL('https://nsearchives.nseindia.com/web/sites/default/files/2025-01/PR_cc_22012025_0.pdf',(54,65,900,105),relative=0)
c.showPage()
y=page(5,'Dependencies and honest limits','Keyless speech, with visible recovery')
y=text('<b>Runtime:</b> React + FastAPI; faster-whisper small on CPU. Docker downloads pinned open-source weights during build. No paid API key or GPU is required. Entries and photos remain in browser storage.',54,y,size=19)-17
y=text('<b>Costs and failure:</b> hosted compute and bandwidth still cost money. CPU transcription may be slow. Noise, accents and code-switching can produce errors. Users correct transcripts, retry or type; we never invent missing speech.',54,y,size=19)-17
y=text('<b>Privacy:</b> audio is processed temporarily on the app server. With Docker, that server is local; when hosted, audio leaves the device. Browser data can be lost when site storage is cleared.',54,y,size=18)-14
text('No guaranteed background alarm, trading prevention or better returns. Wispr Flow build dictation and human language testing must be evidenced separately; no unverified use is claimed.',54,y,size=15,color=muted)
c.showPage()
y=page(6,'Launch and measurement','Prove that people come back')
y=text('<b>Recruit 50 people:</b> 30 traders and 20 investors through opt-in community invitations and founder-led demos. Run five observed sessions first, then a four-week pilot. No current traction is claimed.',54,y,size=19)-19
y=text('<b>Pilot targets:</b> 80% save a first decision within one minute without help; 60% return to an earlier decision in a later week; 50% explain a useful lesson using their saved reason and later evidence.',54,y,size=19)-19
y=text('<b>Go / no-go:</b> if users record but never return, fix retrieval and relevance before adding features. The main risk is that a momentary convenience never becomes a useful habit.',54,y,size=19)-19
text('Next: validate recognition with real Indian speakers, protect originals across devices, and test sustainable pricing. Round 2 proves the core loop; the finale extends the same product.',54,y,size=17,color=muted)
c.showPage();c.save()
r=PdfReader(OUT)
assert len(r.pages)==6
for i,p in enumerate(r.pages):
    assert len(p.extract_text())>300,(i,p.extract_text())
assert OUT.stat().st_size<10*1024*1024
print(str(OUT));print('6 pages; extractable text;',OUT.stat().st_size,'bytes')
