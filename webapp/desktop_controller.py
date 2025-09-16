# import pyautogui
# import asyncio
# from typing import Dict, Tuple
# import math

# class DesktopCursorController:
#     def __init__(self):
#         self.is_active = False
#         self.current_position = None
#         self.sensitivity = 1.0
#         self.screen_width, self.screen_height = pyautogui.size()
        
#         # Disable pyautogui failsafe for smoother control
#         pyautogui.FAILSAFE = False
        
#     def set_sensitivity(self, sensitivity: float):
#         """Set cursor movement sensitivity (0.1 to 5.0)"""
#         self.sensitivity = max(0.1, min(5.0, sensitivity))
    
#     def start_control(self):
#         """Start desktop cursor control"""
#         self.is_active = True
#         self.current_position = pyautogui.position()
#         print("Desktop cursor control activated")
    
#     def stop_control(self):
#         """Stop desktop cursor control"""
#         self.is_active = False
#         print("Desktop cursor control deactivated")
    
#     def update_cursor_position(self, gyro_data: Dict) -> Tuple[int, int]:
#         """
#         Update desktop cursor position based on gyroscope data
#         Returns new (x, y) position
#         """
#         if not self.is_active:
#             return None
            
#         # Get current cursor position
#         current_x, current_y = pyautogui.position()
        
#         # Calculate movement based on gyroscope data
#         # X-axis (pitch) controls vertical movement
#         # Z-axis (yaw) controls horizontal movement
#         delta_x = -gyro_data['z'] * self.sensitivity * 50  # Horizontal
#         delta_y = -gyro_data['x'] * self.sensitivity * 50  # Vertical
        
#         # Calculate new position
#         new_x = current_x + delta_x
#         new_y = current_y + delta_y
        
#         # Keep cursor within screen bounds
#         new_x = max(0, min(self.screen_width - 1, new_x))
#         new_y = max(0, min(self.screen_height - 1, new_y))
        
#         # Move cursor
#         pyautogui.moveTo(new_x, new_y, duration=0)
        
#         return int(new_x), int(new_y)
    
#     def click(self, button='left'):
#         """Perform a click at current cursor position"""
#         if self.is_active:
#             pyautogui.click(button=button)
    
#     def double_click(self):
#         """Perform a double click at current cursor position"""
#         if self.is_active:
#             pyautogui.doubleClick()
    
#     def right_click(self):
#         """Perform a right click at current cursor position"""
#         if self.is_active:
#             pyautogui.rightClick()
    
#     def scroll(self, direction: str, amount: int = 3):
#         """Scroll in specified direction"""
#         if self.is_active:
#             if direction == 'up':
#                 pyautogui.scroll(amount)
#             elif direction == 'down':
#                 pyautogui.scroll(-amount)
    
#     def drag(self, start_x: int, start_y: int, end_x: int, end_y: int):
#         """Perform drag operation"""
#         if self.is_active:
#             pyautogui.drag(end_x - start_x, end_y - start_y, duration=0.5)

# # Global controller instance
# desktop_controller = DesktopCursorController()
