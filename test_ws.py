import asyncio
import websockets
import json

async def test_ws():
    uri = "ws://localhost:8000/ws/live"
    try:
        async with websockets.connect(uri) as websocket:
            print(f"Connected to {uri}")
            for i in range(3):
                message = await websocket.recv()
                data = json.loads(message)
                print(f"Received: {data}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_ws())
