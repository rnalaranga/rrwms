import sys

with open('src/pages/Maintenance.jsx', 'r') as f:
    lines = f.readlines()

# line 270 is index 269
print("Line 269:", lines[268].strip())
print("Line 270:", lines[269].strip())
print("Line 464:", lines[463].strip())
print("Line 465:", lines[464].strip())

# We want to remove index 269 up to index 463 (inclusive)
new_lines = lines[:269] + lines[464:]

with open('src/pages/Maintenance.jsx', 'w') as f:
    f.writelines(new_lines)

print("Fixed Maintenance.jsx")
