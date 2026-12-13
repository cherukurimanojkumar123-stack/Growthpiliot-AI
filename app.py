import streamlit as st
import pandas as pd
import plotly.express as px
from database import init_db, add_lead, get_leads, update_lead_status, add_followup, get_followups, add_post, get_posts, add_campaign, get_campaigns
from ai_tools import generate_text, score_lead

st.set_page_config(page_title="GrowthPilot AI", page_icon="🚀", layout="wide")
init_db()

st.title("🚀 GrowthPilot AI")
st.caption("AI-powered business growth and marketing assistant")

pages = [
    "Dashboard", "Lead Management", "AI Lead Scoring",
    "Follow-up Assistant", "Content Marketing", "Social Media Planner",
    "Campaign Generator", "Analytics"
]
page = st.sidebar.radio("Navigation", pages)

leads = get_leads()
df = pd.DataFrame(leads)

if page == "Dashboard":
    st.subheader("Business overview")
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Total leads", len(leads))
    c2.metric("Hot leads", sum(1 for x in leads if x["score"] >= 70))
    c3.metric("Converted", sum(1 for x in leads if x["status"] == "Converted"))
    c4.metric("Follow-ups", len(get_followups()))
    st.info("Start by adding customer enquiries in Lead Management. Then score leads and generate follow-up messages.")
    if leads:
        st.dataframe(pd.DataFrame(leads)[["name", "interest", "score", "status"]], use_container_width=True)
    else:
        st.warning("No leads yet. Add a sample lead to get started.")

elif page == "Lead Management":
    st.subheader("Manage customer leads")
    with st.form("lead_form", clear_on_submit=True):
        name = st.text_input("Customer name")
        email = st.text_input("Email")
        interest = st.text_input("Product / service interest")
        budget = st.number_input("Budget (₹)", min_value=0, step=500)
        enquiry_count = st.number_input("Number of enquiries", min_value=1, value=1, step=1)
        submitted = st.form_submit_button("Add lead")
        if submitted:
            if name.strip():
                score = score_lead(budget, interest, int(enquiry_count))
                add_lead(name.strip(), email.strip(), interest.strip(), float(budget), int(enquiry_count), score)
                st.success(f"Lead added. Initial score: {score}/100")
                st.rerun()
            else:
                st.error("Please enter a customer name.")
    if leads:
        st.markdown("#### Existing leads")
        for lead in leads:
            with st.expander(f'{lead["name"]} — {lead["interest"]} — Score {lead["score"]}'):
                st.write(f'Email: {lead["email"] or "Not provided"}')
                st.write(f'Budget: ₹{lead["budget"]:,.0f}')
                new_status = st.selectbox("Status", ["New", "Contacted", "Converted", "Lost"],
                                          index=["New", "Contacted", "Converted", "Lost"].index(lead["status"]),
                                          key=f'status_{lead["id"]}')
                if st.button("Update status", key=f'update_{lead["id"]}'):
                    update_lead_status(lead["id"], new_status)
                    st.success("Status updated.")
                    st.rerun()

elif page == "AI Lead Scoring":
    st.subheader("Lead scoring")
    st.write("This prototype uses a transparent rule-based score, not a trained prediction model.")
    if leads:
        st.dataframe(pd.DataFrame(leads)[["name", "interest", "budget", "enquiry_count", "score", "status"]], use_container_width=True)
        st.caption("Hot: 70–100 | Warm: 40–69 | Cold: 0–39")
    else:
        st.info("Add leads first.")

elif page == "Follow-up Assistant":
    st.subheader("Generate a follow-up message")
    if leads:
        choices = {f'{x["name"]} — {x["interest"]}': x for x in leads}
        selected = st.selectbox("Choose a lead", list(choices))
        lead = choices[selected]
        tone = st.selectbox("Tone", ["Friendly", "Professional", "Persuasive"])
        if st.button("Generate follow-up"):
            prompt = f"Write a concise {tone.lower()} follow-up message for a business customer named {lead['name']} interested in {lead['interest']}. Do not invent discounts or promises."
            st.session_state.followup_draft = generate_text(prompt)
        draft = st.text_area("Message draft", value=st.session_state.get("followup_draft", ""), height=150)
        if st.button("Save follow-up draft"):
            if draft.strip():
                add_followup(lead["id"], draft.strip())
                st.success("Draft saved.")
    else:
        st.info("Add a lead before generating a follow-up.")
    st.markdown("#### Saved follow-ups")
    saved = get_followups()
    if saved:
        st.dataframe(pd.DataFrame(saved), use_container_width=True)

elif page == "Content Marketing":
    st.subheader("AI content marketing assistant")
    business = st.text_input("Business name")
    product = st.text_input("Product or service")
    audience = st.text_input("Target audience")
    objective = st.selectbox("Content type", ["Social media caption", "Product description", "Blog idea", "Promotional message"])
    if st.button("Generate content"):
        if business and product:
            prompt = f"Create a {objective.lower()} for {business}, promoting {product}, for target audience {audience or 'general customers'}. Make it clear, useful and truthful."
            st.session_state.content_result = generate_text(prompt)
        else:
            st.warning("Enter business name and product/service.")
    st.text_area("Generated content", value=st.session_state.get("content_result", ""), height=220)

elif page == "Social Media Planner":
    st.subheader("Social media content planner")
    with st.form("post_form", clear_on_submit=True):
        platform = st.selectbox("Platform", ["Instagram", "Facebook", "LinkedIn", "X"])
        post_date = st.date_input("Planned date")
        post_text = st.text_area("Post content / idea")
        save = st.form_submit_button("Save planned post")
        if save:
            if post_text.strip():
                add_post(platform, str(post_date), post_text.strip())
                st.success("Post added to planner.")
            else:
                st.error("Enter post content.")
    posts = get_posts()
    if posts:
        st.dataframe(pd.DataFrame(posts), use_container_width=True)

elif page == "Campaign Generator":
    st.subheader("AI marketing campaign generator")
    business = st.text_input("Business name", key="camp_business")
    product = st.text_input("Product / service", key="camp_product")
    audience = st.text_input("Target audience", key="camp_audience")
    goal = st.selectbox("Campaign objective", ["Increase sales", "Brand awareness", "Generate leads", "Promote a launch"])
    budget = st.number_input("Campaign budget (₹)", min_value=0, value=5000, step=500)
    if st.button("Generate campaign"):
        if business and product:
            prompt = f"Create a practical marketing campaign for {business}, product {product}, audience {audience or 'general customers'}, objective {goal}, proposed budget ₹{budget}. Include campaign title, message, channels, activities and a suggested budget split. Label estimates as suggestions."
            st.session_state.campaign_result = generate_text(prompt)
        else:
            st.warning("Enter business name and product/service.")
    campaign_text = st.text_area("Campaign plan", value=st.session_state.get("campaign_result", ""), height=250)
    if st.button("Save campaign"):
        if campaign_text.strip():
            add_campaign(business or "Business", product or "Product", campaign_text.strip())
            st.success("Campaign saved.")
    saved_campaigns = get_campaigns()
    if saved_campaigns:
        with st.expander("Saved campaigns"):
            st.dataframe(pd.DataFrame(saved_campaigns), use_container_width=True)

elif page == "Analytics":
    st.subheader("Business analytics")
    if leads:
        data = pd.DataFrame(leads)
        a, b = st.columns(2)
        with a:
            status_counts = data["status"].value_counts().reset_index()
            status_counts.columns = ["Status", "Count"]
            st.plotly_chart(px.bar(status_counts, x="Status", y="Count", title="Leads by status"), use_container_width=True)
        with b:
            score_group = data["score"].apply(lambda s: "Hot" if s >= 70 else ("Warm" if s >= 40 else "Cold"))
            score_counts = score_group.value_counts().rename_axis("Category").reset_index(name="Count")
            st.plotly_chart(px.pie(score_counts, names="Category", values="Count", title="Lead categories"), use_container_width=True)
        converted = int((data["status"] == "Converted").sum())
        conversion = converted / len(data) * 100 if len(data) else 0
        st.metric("Lead conversion rate", f"{conversion:.1f}%")
    else:
        st.info("Add customer leads to populate analytics.")
