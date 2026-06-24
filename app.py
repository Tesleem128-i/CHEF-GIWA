from flask import Flask, render_template, request, jsonify
import os
import json
from datetime import datetime
import sib_api_v3_sdk
from sib_api_v3_sdk.rest import ApiException

app = Flask(__name__)

BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "")
OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "chefgiwa@gmail.com")

MENU = {
    "Rice Dishes": [
        {"id": 1, "name": "Jollof Rice + Chicken", "price": 3500, "image": "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80", "desc": "Party-style smoky jollof with grilled chicken"},
        {"id": 2, "name": "Fried Rice + Turkey", "price": 3800, "image": "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80", "desc": "Nigerian fried rice loaded with veggies & turkey"},
        {"id": 3, "name": "White Rice + Stew", "price": 2800, "image": "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&q=80", "desc": "Fluffy white rice + rich tomato beef stew"},
    ],
    "Soups & Swallow": [
        {"id": 4, "name": "Egusi Soup + Eba", "price": 3000, "image": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80", "desc": "Thick melon seed soup with assorted meat"},
        {"id": 5, "name": "Oha Soup + Fufu", "price": 3200, "image": "https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80", "desc": "Classic Oha leaf soup — no palm oil!"},
        {"id": 6, "name": "Pepper Soup", "price": 2500, "image": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80", "desc": "Spicy catfish pepper soup, chef's special blend"},
    ],
    "Pasta & Continental": [
        {"id": 7, "name": "Stir Fry Spaghetti", "price": 3000, "image": "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400&q=80", "desc": "Wok-tossed spaghetti with peppers & protein"},
        {"id": 8, "name": "Creamy Pasta", "price": 3200, "image": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80", "desc": "Velvety cream sauce pasta with chicken"},
        {"id": 9, "name": "Grilled Chicken Platter", "price": 4500, "image": "https://images.unsplash.com/photo-1598103442097-8b74394b95c8?w=400&q=80", "desc": "Half chicken marinated in Giwa's secret spice"},
    ],
    "Proteins & Sides": [
        {"id": 10, "name": "Asun (Peppered Goat)", "price": 4000, "image": "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80", "desc": "Smoky, spicy grilled goat meat — Abuja favourite"},
        {"id": 11, "name": "Suya Platter", "price": 3500, "image": "https://images.unsplash.com/photo-1529694157872-4e0c0f3b238b?w=400&q=80", "desc": "Skewered beef suya with yaji seasoning"},
        {"id": 12, "name": "Moi Moi (3 pieces)", "price": 1500, "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80", "desc": "Steamed bean pudding — rich, fluffy, satisfying"},
    ],
    "Drinks": [
        {"id": 13, "name": "Zobo Drink (500ml)", "price": 800, "image": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80", "desc": "Chilled hibiscus drink with ginger & pineapple"},
        {"id": 14, "name": "Chapman Cocktail", "price": 1200, "image": "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&q=80", "desc": "Classic Nigerian Chapman mocktail"},
        {"id": 15, "name": "Kunu (500ml)", "price": 700, "image": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&q=80", "desc": "Traditional millet drink, smooth and sweet"},
    ],
}

@app.route("/")
def index():
    return render_template("index.html", menu=MENU)

@app.route("/api/menu")
def get_menu():
    return jsonify(MENU)

@app.route("/api/order", methods=["POST"])
def place_order():
    data = request.json
    name = data.get("name", "")
    phone = data.get("phone", "")
    address = data.get("address", "")
    items = data.get("items", [])
    total = data.get("total", 0)
    notes = data.get("notes", "")

    order_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    order_id = f"CG-{datetime.now().strftime('%H%M%S')}"

    items_html = "".join([
        f"<tr><td style='padding:8px;border-bottom:1px solid #eee'>{item['name']}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #eee'>x{item['qty']}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #eee'>₦{item['price']*item['qty']:,}</td></tr>"
        for item in items
    ])

    owner_html = f"""
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;padding:24px;border-radius:8px">
      <h2 style="color:#e8a045;border-bottom:2px solid #e8a045;padding-bottom:8px">🍽️ New Order — {order_id}</h2>
      <p><strong>Time:</strong> {order_time}</p>
      <p><strong>Customer:</strong> {name}</p>
      <p><strong>Phone:</strong> {phone}</p>
      <p><strong>Address:</strong> {address}</p>
      {"<p><strong>Notes:</strong> " + notes + "</p>" if notes else ""}
      <table style="width:100%;border-collapse:collapse;margin-top:16px">
        <thead><tr style="background:#e8a045;color:#fff">
          <th style="padding:10px;text-align:left">Item</th>
          <th style="padding:10px">Qty</th>
          <th style="padding:10px">Amount</th>
        </tr></thead>
        <tbody>{items_html}</tbody>
        <tfoot><tr style="background:#f9f9f9;font-weight:bold">
          <td colspan="2" style="padding:10px">TOTAL</td>
          <td style="padding:10px">₦{total:,}</td>
        </tr></tfoot>
      </table>
      <p style="margin-top:16px;color:#666;font-size:13px">Payment: <strong>Pay on Delivery</strong></p>
    </div>
    """

    customer_html = f"""
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#111;color:#fff;padding:24px;border-radius:8px">
      <div style="text-align:center;margin-bottom:24px">
        <h1 style="color:#e8a045;margin:0">Chef Giwa</h1>
        <p style="color:#aaa;margin:4px 0">Contemporary Cloud Kitchen</p>
      </div>
      <h2 style="color:#e8a045">Order Confirmed! 🎉</h2>
      <p>Hey <strong>{name}</strong>, your order <strong>#{order_id}</strong> has been received!</p>
      <p>We're cooking it fresh right now. Expect delivery at: <strong>{address}</strong></p>
      <p style="color:#aaa">Payment: <strong style="color:#e8a045">Pay on Delivery</strong></p>
      <hr style="border-color:#333;margin:20px 0">
      <p style="color:#aaa;font-size:13px;text-align:center">Questions? Call us or DM @chefgiwa1 on TikTok</p>
    </div>
    """

    # Demo mode — log to console
    print(f"\n{'='*50}")
    print(f"NEW ORDER: {order_id}")
    print(f"Customer: {name} | Phone: {phone}")
    print(f"Address: {address}")
    print(f"Items: {json.dumps(items, indent=2)}")
    print(f"Total: ₦{total:,}")
    print(f"{'='*50}\n")

    # Send emails via Brevo if key is set
    if BREVO_API_KEY:
        try:
            configuration = sib_api_v3_sdk.Configuration()
            configuration.api_key["api-key"] = BREVO_API_KEY
            api_instance = sib_api_v3_sdk.TransactionalEmailsApi(sib_api_v3_sdk.ApiClient(configuration))

            # Notify owner
            api_instance.send_transac_email(sib_api_v3_sdk.SendSmtpEmail(
                to=[{"email": OWNER_EMAIL, "name": "Chef Giwa"}],
                sender={"email": "orders@chefgiwa.com", "name": "Chef Giwa Orders"},
                subject=f"🍽️ New Order #{order_id} - ₦{total:,}",
                html_content=owner_html
            ))

            # Confirm to customer (if they provided email)
            customer_email = data.get("email", "")
            if customer_email:
                api_instance.send_transac_email(sib_api_v3_sdk.SendSmtpEmail(
                    to=[{"email": customer_email, "name": name}],
                    sender={"email": "orders@chefgiwa.com", "name": "Chef Giwa"},
                    subject=f"Order Confirmed! #{order_id} 🍽️",
                    html_content=customer_html
                ))
        except ApiException as e:
            print(f"Brevo error: {e}")

    return jsonify({"success": True, "order_id": order_id, "message": "Order placed! We're cooking now 🔥"})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)