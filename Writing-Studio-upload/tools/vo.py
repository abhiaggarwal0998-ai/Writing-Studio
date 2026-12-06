from kokoro_onnx import Kokoro
import soundfile as sf, json, sys
L=["These notes are real. Their writer says: I write far more than I used to, with A.I., and I have become a worse writer. Writing Studio is a writing partner built to reverse that. It helps you think, and it leaves the thinking to you.",
"Ask for a reader, and the Partner says one thing. Here, a question only the writer can answer. The answer goes in the margin, and the idea moves. What was lost was never the sentences. It was the struggle, where the thinking happened.",
"It noticed five more things, and held them back. Open them, and say which one you would rather have heard. That is how you shape your Partner: by reacting to its judgment, not by writing prompts.",
"Ask it to write, and it will not hand you one answer. It offers directions first. Pick one, and the draft arrives as a suggestion, with a gap where only the writer knows what goes. The writer fills it in their own words.",
"Ask why a line falls flat, and it teaches the move: end the sentence on the word that matters. It shows it once. The writer does the next one alone, and the Partner says so. You need me less.",
"At any point, the piece shows who made which call. It is a record of decisions, and every claim in it is the writer's own.",
"Every reply names the practice it drew on, and its source. The replies in this video are scripted for the demo. Writing Studio. You write. Your Partner reads. You decide."]
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin"); v=sys.argv[1] if len(sys.argv)>1 else "af_heart"; d=[]
for i,t in enumerate(L):
    s,sr=k.create(t,voice=v,speed=1.04,lang="en-us"); sf.write(f"vo{i}.wav",s,sr); d.append(round(len(s)/sr,2))
json.dump(d,open("vo.json","w")); print(d,sum(d))
