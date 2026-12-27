"""One real Gemini request: python check_gemini.py"""
import server
code, out = server.generate('What is the menstrual cycle? Answer in two sentences.')
print('SUCCESS: live Gemini reply\n' + out['text'] if code == 200 else f"FAILED ({out['type']}): {out['error']}")
