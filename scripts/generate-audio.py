"""Generate fixed English MP3 files for server hosting.

Uses Microsoft neural TTS over the network, then saves audio into public/audio.
The game only plays these files and never uses the visitor's system voices.
"""

from __future__ import annotations

import asyncio
import json
import re
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "audio-manifest.json"
VOICE = "en-US-JennyNeural"
RATE = "-8%"

# Display text -> spoken text. Keep keys identical to what the game passes to speak().
LINES = {
    "coat": "coat",
    "skirt": "skirt",
    "shirt": "shirt",
    "hat": "hat",
    "shoes": "shoes",
    "paper-cut": "paper cut",
    "jiaozi": "jyow dzuh",
    "kite": "kite",
    "lion": "lion",
    "milk": "milk",
    "Chinese New Year": "Chinese New Year",
    "I": "I",
    "J": "J",
    "K": "K",
    "L": "L",
    "Look at the clothes.": "Look at the clothes.",
    "Put on your shoes.": "Put on your shoes.",
    "Put on your hat.": "Put on your hat.",
    "Put on your coat.": "Put on your coat.",
    "Put on your skirt.": "Put on your skirt.",
    "It's a blue shirt.": "It's a blue shirt.",
    "Happy Chinese New Year!": "Happy Chinese New Year!",
    "Let's make paper-cuts!": "Let's make paper cuts!",
    "Let's eat jiaozi!": "Let's eat jyow dzuh!",
    "I like jiaozi.": "I like jyow dzuh.",
    "Let's fly a kite!": "Let's fly a kite!",
    "Can you say it?": "Can you say it?",
    "I'm happy.": "I'm happy.",
    "It's sunny.": "It's sunny.",
    "I like apples.": "I like apples.",
    "She likes milk.": "She likes milk.",
    "He is tired.": "He is tired.",
    "She is tired.": "She is tired.",
    "Great!": "Great!",
    "Great! Let's go!": "Great! Let's go!",
    "happy": "happy",
    "sad": "sad",
    "angry": "angry",
    "tired": "tired",
    "hungry": "hungry",
    "A": "A",
    "B": "B",
    "I'm happy.": "I'm happy.",
    "I'm sad.": "I'm sad.",
    "I'm angry.": "I'm angry.",
    "I'm tired.": "I'm tired.",
    "I'm hungry.": "I'm hungry.",
    "She is happy.": "She is happy.",
    "She is sad.": "She is sad.",
    "She is angry.": "She is angry.",
    "She is hungry.": "She is hungry.",
    "He is happy.": "He is happy.",
    "He is sad.": "He is sad.",
    "He is angry.": "He is angry.",
    "He is hungry.": "He is hungry.",
    "He is tired. Your turn.": "He is tired. Your turn.",
    "Look! She is happy.": "Look! She is happy.",
    "It's fun! It's a nice show!": "It's fun! It's a nice show!",
    "Happy, happy. Ha ha!": "Happy, happy. Ha ha!",
    "Sad, sad. Boohoo!": "Sad, sad. Boo-hoo!",
    "Angry, angry. Grrr, grrr!": "Angry, angry. Grrr, grrr!",
    "Tired, tired. Phew!": "Tired, tired. Phew!",
    "Hungry, hungry. Yum!": "Hungry, hungry. Yum!",
    "Happy, happy. Ha ha! Sad, sad. Boohoo! Angry, angry. Grrr, grrr! Tired, tired. Phew! Hungry, hungry. Yum!":
        "Happy, happy. Ha ha! Sad, sad. Boo-hoo! Angry, angry. Grrr, grrr! Tired, tired. Phew! Hungry, hungry. Yum!",
    "apple": "apple",
    "boy": "boy",
    "This is an apple, a, a, apple.": "This is an apple, ah, ah, apple.",
    "This is a boy, b, b, boy.": "This is a boy, buh, buh, boy.",
    "It's seven o'clock. I want to go to bed.": "It's seven o'clock. I want to go to bed.",
    "Happy birthday, Kate! Thank you, Grandpa.": "Happy birthday, Kate! Thank you, Grandpa.",
    "Time for dinner! Wow!": "Time for dinner! Wow!",
    "How are you, Danny?": "How are you, Danny?",
    "Well done!": "Well done!",
    # Unit 5 Clothes (PDF p.31-36)
    "My shirt.": "My shirt.",
    "My skirt.": "My skirt.",
    "My coat, hat and shoes.": "My coat, hat and shoes.",
    "Put them in the sun!": "Put them in the sun!",
    "It's fun, fun, fun!": "It's fun, fun, fun!",
    "Let's go!": "Let's go!",
    "Put on your shoes, Jeff.": "Put on your shoes, Jeff.",
    "It's windy.": "It's windy.",
    "No! It's black. I don't like black!": "No! It's black. I don't like black!",
    "Look! It has a black hat, too!": "Look! It has a black hat, too!",
    "I like my hat!": "I like my hat!",
    "It's a blue hat.": "It's a blue hat.",
    "It's a green coat.": "It's a green coat.",
    "They're red shoes.": "They're red shoes.",
    "It's a yellow skirt.": "It's a yellow skirt.",
    "It's a white hat.": "It's a white hat.",
    "sit": "sit",
    "jump": "jump",
    "Let's sit, i, i, sit!": "Let's sit, ih, ih, sit!",
    "Let's jump, j, j, jump!": "Let's jump, juh, juh, jump!",
    "Put on a shirt. It's blue.": "Put on a shirt. It's blue.",
    "Put on a coat. It's red.": "Put on a coat. It's red.",
    "Put on a skirt. It's yellow.": "Put on a skirt. It's yellow.",
    "Put on a hat. It's black.": "Put on a hat. It's black.",
    "Put on shoes. They're green.": "Put on shoes. They're green.",
    "Put on a shirt. It's pink.": "Put on a shirt. It's pink.",
    "What's your favourite hanfu?": "What's your favorite han fu?",
    # Unit 6 Happy holiday! (PDF p.37-42)
    "Happy, happy, Happy Chinese New Year!": "Happy, happy, Happy Chinese New Year!",
    "Let's put on red coats": "Let's put on red coats.",
    "And say, Happy Chinese New Year!": "And say, Happy Chinese New Year!",
    "Welcome!": "Welcome!",
    "Let's put up the paper-cuts!": "Let's put up the paper cuts!",
    "Let's make jiaozi!": "Let's make jyow dzuh!",
    "Yummy!": "Yummy!",
    "That is a lucky jiaozi.": "That is a lucky jyow dzuh.",
    "Oh! That is a lucky jiaozi.": "Oh! That is a lucky jyow dzuh.",
    "A red coat for you!": "A red coat for you!",
    "A hat for you!": "A hat for you!",
    "This is a kite, k, k, kite.": "This is a kite, kuh, kuh, kite.",
    "This is a lion, l, l, lion.": "This is a lion, luh, luh, lion.",
    "Look at my card. It's for Children's Day.": "Look at my card. It's for Children's Day.",
    "My card is for Mid-Autumn Festival.": "My card is for Mid-Autumn Festival.",
    "My card is for Chinese New Year.": "My card is for Chinese New Year.",
    "My card is for Christmas.": "My card is for Christmas.",
    "Dragon Boat Festival": "Dragon Boat Festival",
    "Children's Day": "Children's Day",
    "Mid-Autumn Festival": "Mid-Autumn Festival",
    "Christmas": "Christmas",
    # Wrap up (PDF p.44 + ABC A-L review)
    "I like milk.": "I like milk.",
    "It's rainy.": "It's rainy.",
    "I like bread.": "I like bread.",
    "It's snowy.": "It's snowy.",
    "She likes bananas.": "She likes bananas.",
    "C": "C",
    "D": "D",
    "E": "E",
    "F": "F",
    "G": "G",
    "H": "H",
    "cat": "cat",
    "dog": "dog",
    "egg": "egg",
    "fish": "fish",
    "girl": "girl",
    # The ABC song (PDF p.5-6) - remaining letters M-Z + song lines
    "M": "M",
    "N": "N",
    "O": "O",
    "P": "P",
    "Q": "Q",
    "R": "R",
    "S": "S",
    "T": "T",
    "U": "U",
    "V": "V",
    "W": "W",
    "X": "X",
    "Y": "Y",
    "Z": "Z",
    "A, B, C, D, E, F, G,": "A, B, C, D, E, F, G.",
    "H, I, J, K, L, M, N, O, P,": "H, I, J, K, L, M, N, O, P.",
    "Q, R, S, T, U, V,": "Q, R, S, T, U, V.",
    "W, X, Y and Z.": "W, X, Y and Z.",
    "Now I know my ABCs.": "Now I know my A B Cs.",
    "26 letters from A to Z!": "26 letters from A to Z!",
    # Unit 2 Food (PDF p.13-18)
    "banana": "banana",
    "noodles": "noodles",
    "bread": "bread",
    "rice": "rice",
    "Let's eat, eat, eat!": "Let's eat, eat, eat!",
    "Apples and bananas, yummy!": "Apples and bananas, yummy!",
    "Rice and noodles, yummy!": "Rice and noodles, yummy!",
    "Milk and bread, yummy!": "Milk and bread, yummy!",
    "Let's eat!": "Let's eat!",
    "Thank you!": "Thank you!",
    "I like bananas. I like milk.": "I like bananas. I like milk.",
    "I love banana milk!": "I love banana milk!",
    "I like rice and noodles.": "I like rice and noodles.",
    "I like bread and apples.": "I like bread and apples.",
    "I like noodles and rice.": "I like noodles and rice.",
    "I like noodles and apples.": "I like noodles and apples.",
    "I like milk and rice.": "I like milk and rice.",
    "I like apples and bread.": "I like apples and bread.",
    "I like milk. It's good for me.": "I like milk. It's good for me.",
    "I like bananas. They're good for me.": "I like bananas. They're good for me.",
    "I like apples. They're good for me.": "I like apples. They're good for me.",
    "I like my cat, c, c, cat.": "I like my cat, kuh, kuh, cat.",
    "I like my dog, d, d, dog.": "I like my dog, duh, duh, dog.",
    # Unit 3 Weather (PDF p.19-24)
    "windy": "windy",
    "snowy": "snowy",
    "rainy": "rainy",
    "sunny": "sunny",
    "What's the weather like?": "What's the weather like?",
    "It's windy, windy. Whoo!": "It's windy, windy. Whoo!",
    "It's snowy, snowy. Brr!": "It's snowy, snowy. Brr!",
    "It's rainy, rainy. Splash!": "It's rainy, rainy. Splash!",
    "It's sunny, sunny. Hooray!": "It's sunny, sunny. Hooray!",
    "May, look!": "May, look!",
    "Don't worry, May. Let's wait for rainy days.": "Don't worry, May. Let's wait for rainy days.",
    "It's rainy! Hooray!": "It's rainy! Hooray!",
    "I have an egg, e, e, egg.": "I have an egg, eh, eh, egg.",
    "I have a fish, f, f, fish.": "I have a fish, fuh, fuh, fish.",
    "In Beijing, it's sunny.": "In Beijing, it's sunny.",
    "In Shanghai, it's rainy.": "In Shanghai, it's rainy.",
    "In Guangzhou, it's windy.": "In Guangzhou, it's windy.",
    "In Chengdu, it's cloudy.": "In Chengdu, it's cloudy.",
    "In Sanya, it's sunny.": "In Sanya, it's sunny.",
    "In Dalian, it's snowy.": "In Dalian, it's snowy.",
    "In Chongqing, it's rainy.": "In Chongqing, it's rainy.",
    # Unit 4 Seasons (PDF p.25-30)
    "spring": "spring",
    "summer": "summer",
    "autumn": "autumn",
    "winter": "winter",
    "Spring, summer, autumn, winter.": "Spring, summer, autumn, winter.",
    "Four seasons of the year!": "Four seasons of the year!",
    "It's spring.": "It's spring.",
    "It's summer.": "It's summer.",
    "It's autumn.": "It's autumn.",
    "It's winter.": "It's winter.",
    "It's spring. I like spring.": "It's spring. I like spring.",
    "It's summer. I like summer.": "It's summer. I like summer.",
    "It's autumn. I like autumn.": "It's autumn. I like autumn.",
    "It's winter. I like winter.": "It's winter. I like winter.",
    "Look at that girl, g, g, girl.": "Look at that girl, guh, guh, girl.",
    "Look at that hat, h, h, hat.": "Look at that hat, huh, huh, hat.",
    "It's spring. It's sunny.": "It's spring. It's sunny.",
    "It's summer. It's sunny.": "It's summer. It's sunny.",
    "It's autumn. It's windy.": "It's autumn. It's windy.",
    "It's winter. It's snowy.": "It's winter. It's snowy.",
    "I like spring.": "I like spring.",
    "I like summer.": "I like summer.",
    "I like autumn.": "I like autumn.",
    "I like winter.": "I like winter.",
    "Red, yellow, green... Lots of colours!": "Red, yellow, green. Lots of colours!",
    "Let's play!": "Let's play!",
    "Let's make some pictures!": "Let's make some pictures!",
    "Go!": "Go!",
    # Remaining ABC / Food / Weather lines used by the last three units
    "I like bananas.": "I like bananas.",
    "I like rice.": "I like rice.",
    "I like noodles.": "I like noodles.",
    "Me too! But...": "Me too! But...",
    "Oh, no!": "Oh, no!",
    "Thank you, Dad!": "Thank you, Dad!",
    "cloudy": "cloudy",
    "It's cloudy.": "It's cloudy.",
}


def slug(text: str) -> str:
    value = text.strip().lower().replace("'", "")
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


async def synthesize(text: str, spoken: str, dest: Path) -> None:
    communicate = edge_tts.Communicate(spoken, VOICE, rate=RATE)
    await communicate.save(str(dest))


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for text, spoken in LINES.items():
        name = f"{slug(text)}.mp3"
        dest = OUT_DIR / name
        if dest.exists() and dest.stat().st_size > 0:
            print(f"skip {name}")
        else:
            print(f"generating {name} <- {spoken}")
            await synthesize(text, spoken, dest)
        manifest[text] = f"/audio/{name}"
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(manifest)} files")


if __name__ == "__main__":
    asyncio.run(main())
