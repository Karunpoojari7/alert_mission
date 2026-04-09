from PIL import Image
import os

def make_transparent(input_path, output_path):
    if not os.path.exists(input_path):
        print(f"Error: {input_path} not found")
        return
    
    img = Image.open(input_path)
    img = img.convert("RGBA")
    datas = img.getdata()
    
    newData = []
    for item in datas:
        # If the pixel is close to white, make it transparent
        if item[0] > 245 and item[1] > 245 and item[2] > 245:
            newData.append((255, 255, 255, 0))
        else:
            newData.append(item)
            
    img.putdata(newData)
    img.save(output_path, "PNG")
    print(f"Successfully saved transparent logo to {output_path}")

input_img = r"C:\Users\Karun Poojari\Downloads\netwatch-INSTANT-RUN\netwatch-instant\frontend\public\logo_alerta.png"
output_img = r"C:\Users\Karun Poojari\Downloads\netwatch-INSTANT-RUN\netwatch-instant\frontend\public\logo_alerta_transparent.png"
make_transparent(input_img, output_img)
