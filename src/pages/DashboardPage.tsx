import "./DashboardPage.scss";

const DashboardPage = () => {
  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>HITL Dashboard</h1>
        <p>Monitor and manage Human-in-the-Loop tasks</p>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>Pending Tasks</h3>
            <p className="stat-number">24</p>
            <span className="stat-change positive">+3 from yesterday</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Completed Today</h3>
            <p className="stat-number">12</p>
            <span className="stat-change positive">+5 from yesterday</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Success Rate</h3>
            <p className="stat-number">94.2%</p>
            <span className="stat-change positive">+2.1% from last week</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-content">
            <h3>Avg Response Time</h3>
            <p className="stat-number">2.4m</p>
            <span className="stat-change negative">+0.3m from yesterday</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="content-section">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-time">2 minutes ago</span>
              <span className="activity-desc">Task #1234 completed successfully</span>
            </div>
            <div className="activity-item">
              <span className="activity-time">15 minutes ago</span>
              <span className="activity-desc">New task #1235 assigned for review</span>
            </div>
            <div className="activity-item">
              <span className="activity-time">1 hour ago</span>
              <span className="activity-desc">Task #1233 flagged for manual review</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;