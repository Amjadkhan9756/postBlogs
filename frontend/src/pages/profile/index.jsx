// pages/profile.tsx or .jsx
import DashboardLayout from "@/layout/dasboardLayout";
import UserLayout from "@/layout/userlayout";
import React, { useEffect, useState } from "react";
import styles from "./style.module.css";
import { clientServer } from "@/config";
import Avatar from "@/Component/Avatar";
import VerifiedBadge from "@/Component/VerifiedBadge";
import { useSelector, useDispatch } from "react-redux";
import { getAboutUser } from "@/config/redux/action/authaction";
import { allPosts } from "@/config/redux/action/postaction";

const Profile = () => {
  const postreducer = useSelector((state) => state.postsreducer);

  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);
  const [userProfile, setuserProfile] = useState({});
  const [userPosts, setUserPosts] = useState([]);
  const [isOpenModal, setisOpenModal] = useState(false);
  const [Expreince, setExpreince] = useState();
  const [updateProfileBtn, setupdateProfileBtn] = useState(true);
  const [isOpenModalForEdu, setisOpenModalForEdu] = useState(false);

  // --- Editable "About" section state ---
  const [isEditingAbout, setisEditingAbout] = useState(false);
  const [aboutDraft, setaboutDraft] = useState("");

  useEffect(() => {

    dispatch(getAboutUser({ token: localStorage.getItem("token") }));
    dispatch(allPosts());


  }, [])

  const [inputData, setinputData] = useState({ company: "", position: "", year: "" });
  const [inputDataEdu, setinputDataEdu] = useState({ school: "", degree: "", fieldStudy: "" })

  const handleInputWorkChnage = async (e) => {
    const { name, value } = e.target;
    setinputData({ ...inputData, [name]: value })



  }
  const handleInputWorkChnageEdu = async (e) => {
    const { name, value } = e.target;
    setinputDataEdu({ ...inputDataEdu, [name]: value })



  }

  useEffect(() => {

    console.log(" the company is that here please check that", authState.user)
    if (authState.user != undefined) {
      setuserProfile(authState.user);
      let post = postreducer.posts?.filter((post) => {
        return post.userId?.username === authState.user?.userId?.username;
      });
      setUserPosts(post);
    }
  }, [authState.user, postreducer.posts]);

  const uploadprofilePicture = async (file) => {
    const formData = new FormData();
    formData.append("profile_picture", file);
    formData.append("token", localStorage.getItem("token"));
    const response = await clientServer.post("/update_profile_picture", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    await dispatch(getAboutUser({ token: localStorage.getItem("token") }));
  };

  const updateProfileData = async () => {
    const request = await clientServer.post("/user_update", {
      token: localStorage.getItem("token"),
      name: userProfile.userId.name,
    });

    const response = await clientServer.post("/update_Profile_Data", {
      token: localStorage.getItem("token"),
      bio: userProfile.bio,
      currentPost: userProfile.currentPost,
      postwork: userProfile.postwork,
      education: userProfile.education,
      about: userProfile.about,
    });
    await dispatch(getAboutUser({ token: localStorage.getItem("token") }));
    setupdateProfileBtn(false);
  };
  return (
    <UserLayout >
      <DashboardLayout>
        <div className={styles.profilePage}>
          <div className={styles.pageHeading}>
            <span>Account</span>
            <h1>My profile</h1>
          </div>
          {authState.user && userProfile?.userId && (
            <div className={styles.profileContainer}>
              <div className={styles.banner}></div>

              <div className={styles.header}>
                <div className={styles.profileAvatar}>
                  <label
                    htmlFor="uploadprofilePicture"
                    className={styles.profile_overlay}
                  >
                    <p className="">edit </p>
                  </label>
                  <input
                    onChange={(e) => uploadprofilePicture(e.target.files[0])}
                    type="file"
                    id="uploadprofilePicture"
                    style={{ display: "none" }}
                  />
                  <Avatar
                    src={userProfile.userId?.profilePicture}
                    name={userProfile.userId?.username}
                    className={styles.profilePic}
                    initialClassName={styles.profilePicInitials}
                  />
                </div>

                <div className={styles.userInfoConnect}>
                  <div className={styles.userInfo}>
                    <span className={styles.profileName}>
                      <input
                        type="text"
                        className={styles.editname}
                        value={userProfile.userId?.username || ""}
                        onChange={(e) => {
                          setuserProfile({
                            ...userProfile,
                            userId: { ...userProfile.userId, name: e.target.value },
                          });
                          setupdateProfileBtn(true);
                        }}
                      />
                      <VerifiedBadge verified={userProfile.userId?.verified} size={20} />
                    </span>
                    <p className={styles.headline}>
                      {authState.user?.postwork?.[0]?.company}
                    </p>
                    <div className={styles.textarea_container}>
                      <textarea
                        name=""
                        id=""
                        value={userProfile.bio || ""}
                        onChange={(e) => {
                          setuserProfile({ ...userProfile, bio: e.target.value });
                        }}
                        rows={Math.max(3, Math.ceil((userProfile.bio || "").length / 80))}
                        style={{}}
                      />
                    </div>
                  </div>
                </div>
                {userProfile != authState.user && (
                  <div className={styles.profileActions}>
                    <div
                      className={styles.updateProfileBtn}
                      onClick={() => updateProfileData()}
                    >
                      Update Profile
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.profileDetails}>
                <div className={styles.detailCard}>
                  <span>Name</span>
                  <strong>{userProfile.userId?.name || "Not added"}</strong>
                </div>
                <div className={styles.detailCard}>
                  <span>Username</span>
                  <strong>{userProfile.userId?.username ? `@${userProfile.userId.username}` : "Not added"}</strong>
                </div>
                <div className={styles.detailCard}>
                  <span>Email</span>
                  <strong>{userProfile.userId?.email || "Not added"}</strong>
                </div>
                <div className={styles.detailCard}>
                  <span>Current role</span>
                  <strong>
                    {userProfile.currentPost || userProfile.postwork?.[0]?.position || "Not added"}
                  </strong>
                </div>
              </div>

              <div className={styles.section}>
                <h3>About</h3>
                {isEditingAbout ? (
                  <div>
                    <textarea
                      className={styles.addExpreinceInput}
                      value={aboutDraft}
                      onChange={(e) => setaboutDraft(e.target.value)}
                      rows={5}
                    />
                    <div
                      onClick={() => {
                        setuserProfile({ ...userProfile, about: aboutDraft });
                        setisEditingAbout(false);
                      }}
                      className={styles.updateProfileBtnEX}
                    >
                      Save
                    </div>
                    <div
                      onClick={() => setisEditingAbout(false)}
                      className={styles.updateProfileBtnEX}
                    >
                      Cancel
                    </div>
                  </div>
                ) : (
                  <p
                    onClick={() => {
                      setaboutDraft(userProfile.about || "");
                      setisEditingAbout(true);
                    }}
                  >
                    {userProfile.about || "update here about your bio  "}
                  </p>
                )}
              </div>

              <div className={styles.section}>
                <h3>Experience</h3>
                {userProfile.postwork?.length > 0 ? (
                  userProfile.postwork.map((work, idx) => (
                    <div key={idx} className={styles.card}>
                      <h4>{work.position}</h4>
                      <p>{work.company}</p>
                      <p>{work.years}</p>
                    </div>
                  ))
                ) : (
                  <p>No postwork..... posted</p>
                )}
                <button
                  onClick={() => { setisOpenModal(true) }}
                  className={styles.addExpreince}>Add Experience</button>
              </div>

              <div className={styles.section}>
                <h3>Education</h3>
                {userProfile.education?.length > 0 ? (
                  userProfile.education.map((edu, idx) => (
                    <div key={idx} className={styles.card}>
                      <h4>{edu.school}</h4>
                      <p>{edu.degree}</p>
                      <p>{edu.fieldStudy}</p>
                    </div>
                  ))
                ) : (
                  <p>No education details available.</p>
                )}
                <button
                  onClick={() => { setisOpenModalForEdu(true) }}
                  className={styles.addExpreinceEdu}>Add Education</button>
              </div>
            </div>
          )}

          {isOpenModal &&

            <div

              onClick={() => { setisOpenModal(false) }}
              className={styles.commentsContainer}>


              <div
                onClick={(e) => e.stopPropagation()}
                className={styles.AllCommentsContainer}>
                <input onChange={handleInputWorkChnage} name="company" className={styles.addExpreinceInput} type="text" placeholder="Enter Company" />
                <input onChange={handleInputWorkChnage} name="position" className={styles.addExpreinceInput} type="text" placeholder="Enter Position " />
                <input onChange={handleInputWorkChnage} name="years" className={styles.addExpreinceInput} type="Number" placeholder="Enter Year " />
                <div

                  onClick={() => { setuserProfile({ ...userProfile, postwork: [...userProfile.postwork, inputData] }), setisOpenModal(false) }}
                  className={styles.updateProfileBtnEX}>Add Work
                </div>
              </div>
            </div>
          }

          {isOpenModalForEdu &&

            <div

              onClick={() => { setisOpenModalForEdu(false) }}
              className={styles.commentsContainer}>


              <div
                onClick={(e) => e.stopPropagation()}
                className={styles.AllCommentsContainer}>
                <input onChange={handleInputWorkChnageEdu} name="school" className={styles.addExpreinceInput} type="text" placeholder="Enter School" />
                <input onChange={handleInputWorkChnageEdu} name="degree" className={styles.addExpreinceInput} type="text" placeholder="Enter degree " />
                <input onChange={handleInputWorkChnageEdu} name="fieldStudy" className={styles.addExpreinceInput} type="text" placeholder="Enter Fieldstudy " />
                <div

                  onClick={() => { setuserProfile({ ...userProfile, education: [...userProfile.education, inputDataEdu] }), setisOpenModalForEdu(false) }}
                  className={styles.updateProfileBtnEX}>Add Education...
                </div>
              </div>
            </div>
          }





        </div>
      </DashboardLayout>
    </UserLayout>
  );
};

export default Profile;