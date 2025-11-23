import requests

# Create a coupon manager user
response = requests.post("http://localhost:8000/api/users/", params={
    "username": "couponmanager",
    "email": "manager@company.com",
    "full_name": "Coupon Manager",
    "password": "password123",
    "is_coupon_manager": "true"
})

print("Status Code:", response.status_code)
print("Response Text:", response.text)