import time
import threading
import mss
import requests
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO
from pynput import keyboard, mouse
import pygetwindow as gw
import ctypes
import random

# Global counters for keyboard and mouse events
key_count = 0
mouse_click_count = 0
last_activity_time = time.time()  # Tracks the last time activity was detected
inactivity_threshold = 30  # Number of seconds of inactivity to consider "sleep state"
sleep_state = False  # Flag to indicate sleep state

SERVER_URL = 'http://172.20.1.23:5174/images/upload'  # Replace with your server's IP address

# Paths to the red and green check icons
RED_CHECK_ICON_PATH = "red_check.png"
GREEN_CHECK_ICON_PATH = "green_check.png"

# Active window tracking function
def get_active_window():
    try:
        active_window = gw.getActiveWindow()
        if active_window:
            return active_window.title
        else:
            return "No active window"
    except Exception as e:
        print(f"Error getting active window: {e}")
        return "Error"

# Keyboard listener function
def on_key_press(key):
    global key_count, last_activity_time, sleep_state
    key_count += 1
    last_activity_time = time.time()  # Update last activity time
    sleep_state = False  # Reset sleep state on activity

def start_keyboard_listener():
    with keyboard.Listener(on_press=on_key_press) as listener:
        listener.join()

# Mouse listener function
def on_click(x, y, button, pressed):
    global mouse_click_count, last_activity_time, sleep_state
    if pressed:
        mouse_click_count += 1
        last_activity_time = time.time()  # Update last activity time
        sleep_state = False  # Reset sleep state on activity

def start_mouse_listener():
    with mouse.Listener(on_click=on_click) as listener:
        listener.join()

def take_screenshot():
    global sleep_state
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)  # PROCESS_PER_MONITOR_DPI_AWARE
    except Exception:
        try:
            ctypes.windll.user32.SetProcessDPIAware()
        except Exception:
            pass
    with mss.mss() as sct:
        while True:
            timestamp = time.strftime("%Y%m%d_%H%M%S")
            screenshot_filename = f"screenshot_{timestamp}"  # Save as JPG
            
            # Check for inactivity (sleep state)
            if time.time() - last_activity_time > inactivity_threshold:
                sleep_state = True  # Set sleep state if inactivity threshold is crossed

            # Get the active window name
            active_window = get_active_window()

            current_time_1 = time.strftime("%Y-%m-%d %H:%M:%S")
            status_text = f"{current_time_1}\nKeys: {key_count}   |   Mouse: {mouse_click_count} \n{active_window}"
            # Add "Sleep state" if the system is inactive
            if sleep_state:
                status_text += " | Sleep state"
            
            # Load the red and green check icons
            red_check_icon = Image.open(RED_CHECK_ICON_PATH)
            green_check_icon = Image.open(GREEN_CHECK_ICON_PATH)

            # Choose the appropriate icon based on the count of mouse clicks and keyboard presses
            if active_window == "Windows Default Lock Screen":
                check_icon = red_check_icon  # Red check for no activity
                screenshot_filename = screenshot_filename +"-sleep"
            elif mouse_click_count == 0 and key_count == 0:
                screenshot_filename = screenshot_filename + "-idle"
                check_icon = red_check_icon
            else:
                check_icon = green_check_icon  # Green check for any activity
                screenshot_filename = screenshot_filename +"-work"

            print(f"window: {active_window}")
            screenshot_filename = screenshot_filename + ".jpg"

            for i, monitor in enumerate(sct.monitors[1:], start=1):
                # Capture the full screen
                img = sct.grab(monitor)
                img = Image.frombytes('RGB', img.size, img.rgb)

                # Resize the image to 1200x
                img = img.resize((1200, int(1200/img.size[0]*img.size[1])), Image.LANCZOS)

                # Add text to the image (key count, mouse count, active window, sleep state)
                draw = ImageDraw.Draw(img)
                # font = ImageFont.load_default()  # Use default font, or load a custom one if available
                font = ImageFont.truetype("arial.ttf", 22) 
                

                # Position text at the bottom of the image (padding of 10 pixels from the bottom)
                text_position = (10, img.height - 30-75)  # Adjust Y-coordinate to place it at the bottom
                draw.text(text_position, status_text, fill="red", font=font)

                # key_count = 0
                # mouse_click_count = 0
                # Resize the check icon to fit the image
                check_icon = check_icon.resize((80, 80))

                # Position the check icon at the bottom right corner
                icon_position = (img.width - check_icon.width - 10, img.height - check_icon.height - 10)

                # Paste the check icon onto the image
                img.paste(check_icon, icon_position, check_icon.convert("RGBA"))

                # Convert image to bytes with compression
                img_byte_arr = BytesIO()
                img.save(
                    img_byte_arr,
                    format="JPEG",
                    quality=82,
                    optimize=True,
                    progressive=True,
                    subsampling="4:2:0",  # default; smallest; use "4:4:4" only if text looks blurry (larger files)
                )
                # img.save(img_byte_arr, format="WEBP", quality=82, method=6)

                # img.save(img_byte_arr, format='JPEG', quality=80, optimize=True)  # Save as JPEG with quality and optimization
                img_byte_arr.seek(0)  # Move to the beginning of the BytesIO buffer

                # Try to send the screenshot directly
                if not send_screenshot(screenshot_filename, img_byte_arr):
                    print(f"Failed to send {screenshot_filename}.")

            num = random.randint(5, 10)
            time.sleep(num)  # Wait for 5 seconds before taking the next screenshot

# Function to send the screenshot to the server
def send_screenshot(filename, img_byte_arr):
    try:
        # Prepare the file to send
        files = {'file': (filename, img_byte_arr, 'image/jpeg')}
        response = requests.post(SERVER_URL, files=files)
        global key_count, mouse_click_count
        key_count = 0
        mouse_click_count = 0
        if response.status_code in (200, 201):
            print(f"Sent {filename} to server.")
            return True
        else:
            print(f"Failed to send {filename}: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"Error sending {filename}: {e}")
        return False

# Main service to start all threads
def run_service():
    # Start listener threads for keyboard and mouse
    keyboard_thread = threading.Thread(target=start_keyboard_listener)
    mouse_thread = threading.Thread(target=start_mouse_listener)

    keyboard_thread.daemon = True
    mouse_thread.daemon = True
    keyboard_thread.start()
    mouse_thread.start()

    # Start the screenshot thread
    screenshot_thread = threading.Thread(target=take_screenshot)
    screenshot_thread.daemon = True
    screenshot_thread.start()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("Service stopped.")

if __name__ == "__main__":
    run_service()