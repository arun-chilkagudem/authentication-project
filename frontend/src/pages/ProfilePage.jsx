import useAuth from "../hooks/useAuth";

const ProfilePage = () => {
    const {
        user
    } = useAuth();

    return (
        <section className="page-card">
            <h1>
                Profile
            </h1>

            <p>
                This is a protected page.
            </p>

            <div className="profile-details">
                <div>
                    <span>
                        User ID
                    </span>

                    <strong>
                        {user.id}
                    </strong>
                </div>

                <div>
                    <span>
                        Email
                    </span>

                    <strong>
                        {user.email}
                    </strong>
                </div>

                <div>
                    <span>
                        Role
                    </span>

                    <strong>
                        {user.role}
                    </strong>
                </div>
            </div>
        </section>
    );
};

export default ProfilePage;