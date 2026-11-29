"""Tests real Docker inference with explicitly synthetic speech; not human UX evidence."""
import json,time,urllib.request,urllib.error,subprocess,wave,io,os
BASE='http://127.0.0.1:3000'
for _ in range(180):
    try:
        if json.load(urllib.request.urlopen(BASE+'/voicedecisionjournal/api/ready'))['ready']: break
    except Exception: pass
    time.sleep(2)
else: raise AssertionError('Model did not become ready')
assert 'VoiceDecisionJournal' in urllib.request.urlopen(BASE).read().decode()

def send(path):
    return subprocess.run(['curl','--fail-with-body','-sS','-F',f'audio=@{path}','-F','language=en',BASE+'/voicedecisionjournal/api/transcribe'],capture_output=True,text=True)
subprocess.run(['espeak-ng','-w','/tmp/journal-test.wav','I will wait for the quarterly results because I want to see whether sales recover.'],check=True)
start=time.monotonic(); r=send('/tmp/journal-test.wav');assert r.returncode==0,r.stdout
text=json.loads(r.stdout)['text'].lower(); assert 'wait' in text and 'sales' in text,text
print('Real engine, synthetic English fixture: PASS; seconds:',round(time.monotonic()-start,2))
with wave.open('/tmp/journal-silence.wav','wb') as wav:
    wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(16000);wav.writeframes(b'\x00\x00'*16000)
r=send('/tmp/journal-silence.wav');assert not json.loads(r.stdout)['text'].strip(),r.stdout
print('Silence: PASS')
open('/tmp/not-audio','wb').write(b'invalid bytes')
r=send('/tmp/not-audio');assert r.returncode!=0
print('Invalid audio: PASS')
r=subprocess.run(['docker','compose','exec','-T','journal','sh','-c','find /tmp -maxdepth 1 -name "vdj-audio-*"'],capture_output=True,text=True,check=True)
assert not r.stdout.strip(),r.stdout
print('Temporary audio cleanup: PASS')
