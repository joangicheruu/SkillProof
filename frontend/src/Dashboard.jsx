
import { useEffect, useState } from 'react'
import axios from 'axios'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api`

function Dashboard({ user, onLogout }) {

  const [challenges, setChallenges] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [selectedChallenge, setSelectedChallenge] = useState(null)
  const [selectedSubmission, setSelectedSubmission] = useState(null)

  const [submissionForm, setSubmissionForm] = useState({
    project_url: '',
    explanation: '',
  })

  const [reviewForm, setReviewForm] = useState({
    score: '',
    feedback: '',
  })

  const [challengeForm, setChallengeForm] = useState({
    title: '',
    description: '',
    instructions: '',
    required_skills: '',
    difficulty: 'beginner',
    deadline: '',
  })

const [pendingChallenge, setPendingChallenge] = useState(null)
const [paymentPhone, setPaymentPhone] = useState('')
const [paymentId, setPaymentId] = useState(null)
const [paymentStatus, setPaymentStatus] = useState('')
const [paymentLoading, setPaymentLoading] = useState(false)

  const token = localStorage.getItem('token')

  const reviewedSubmissions = submissions.filter(
  (submission) => submission.status === 'reviewed'
)

const averageScore = reviewedSubmissions.length
  ? (
      reviewedSubmissions.reduce(
        (total, submission) => total + Number(submission.score || 0),
        0
      ) / reviewedSubmissions.length
    ).toFixed(1)
  : 0

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Token ${token}`,
    },
  })

  
const loadData = async () => {
  setLoading(true)
  setError('')

  try {
    const challengeResponse = await api.get('/challenges/')
    setChallenges(challengeResponse.data)

    const submissionResponse = await api.get('/submissions/')
    setSubmissions(submissionResponse.data)

  } catch (err) {
    setError('Unable to load information. Please check your connection.')
  } finally {
    setLoading(false)
  }
}


  useEffect(() => {
    loadData()
  }, [])

  const handleSubmissionChange = (e) => {
    setSubmissionForm({
      ...submissionForm,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmitWork = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      await api.post('/submissions/', {
        challenge: selectedChallenge.id,
        project_url: submissionForm.project_url,
        explanation: submissionForm.explanation,
      })

      setMessage('Your work has been submitted successfully!')

      setSubmissionForm({
        project_url: '',
        explanation: '',
      })

      setSelectedChallenge(null)
      loadData()

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to submit your work. Please try again.'
      )
    }
  }

  const handleReviewChange = (e) => {
    setReviewForm({
      ...reviewForm,
      [e.target.name]: e.target.value,
    })
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      await api.patch(
        `/submissions/${selectedSubmission.id}/review/`,
        {
          score: reviewForm.score,
          feedback: reviewForm.feedback,
        }
      )

      setMessage('Assessment saved successfully!')
      setSelectedSubmission(null)

      setReviewForm({
        score: '',
        feedback: '',
      })

      loadData()

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to save assessment. Check the score and try again.'
      )
    }
  }

  const handleChallengeChange = (e) => {
    setChallengeForm({
      ...challengeForm,
      [e.target.name]: e.target.value,
    })
  }

  const handleCreateChallenge = async (e) => {
  e.preventDefault()
  setError('')
  setMessage('')
  setPendingChallenge(null)
  setPaymentId(null)
  setPaymentStatus('')

  try {
    const response = await api.post('/challenges/', {
      ...challengeForm,
      deadline: challengeForm.deadline || null,
    })

    setPendingChallenge(response.data)

    setChallengeForm({
      title: '',
      description: '',
      instructions: '',
      required_skills: '',
      difficulty: 'beginner',
      deadline: '',
    })

    setMessage(
      'Challenge created successfully! Complete the M-Pesa payment below to publish it.'
    )

    await loadData()

  } catch (err) {
    setError(
      err.response?.data?.detail ||
      'Unable to create challenge.'
    )
  }
}

const handleInitiatePayment = async (e) => {
  e.preventDefault()
  setError('')
  setMessage('')
  setPaymentLoading(true)

  try {
    const response = await api.post('/payments/initiate/', {
      challenge_id: pendingChallenge.id,
      phone_number: paymentPhone,
    })

    setPaymentId(response.data.payment_id)
    setPaymentStatus(response.data.status || 'pending')

    setMessage(
      response.data.message ||
      'Payment request sent. Please check your phone.'
    )

  } catch (err) {
    setError(
      err.response?.data?.error ||
      err.response?.data?.detail ||
      'Unable to initiate payment. Please try again.'
    )
  } finally {
    setPaymentLoading(false)
  }
}

const handleCheckPaymentStatus = async () => {
  if (!paymentId) return

  setError('')
  setMessage('')
  setPaymentLoading(true)

  try {
    const response = await api.get(
      `/payments/${paymentId}/status/`
    )

    const currentStatus = response.data.status

    setPaymentStatus(currentStatus)

    if (currentStatus === 'success') {
      setMessage(
        'Payment successful! Your challenge has been published.'
      )

      setPendingChallenge(null)
      setPaymentId(null)
      setPaymentPhone('')
      await loadData()

    } else if (currentStatus === 'failed') {
      setError(
        `Payment failed: ${response.data.result_description}. Your challenge remains a draft.`
      )

    } else {
      setMessage(
        'Your payment is still pending. Please complete the M-Pesa prompt and check again.'
      )
    }

  } catch (err) {
    setError(
      err.response?.data?.error ||
      'Unable to check payment status.'
    )
  } finally {
    setPaymentLoading(false)
  }
}

  const openReview = (submission) => {
    setSelectedSubmission(submission)

    setReviewForm({
      score: submission.score ?? '',
      feedback: submission.feedback ?? '',
    })
  }

  return (
    <div className="dashboard-background min-vh-100">

      <nav className="navbar navbar-expand-lg bg-white shadow-sm px-3 px-md-5">
        <div className="container-fluid">

          <span className="navbar-brand fw-bold text-primary fs-3">
            SkillProof
          </span>

          <div className="d-flex align-items-center gap-3">
            <span className="text-muted small d-none d-sm-block">
              {user.username} ({user.role})
            </span>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>

        </div>
      </nav>

      <main className="container py-5">

        <div className="mb-4">
          <h2 className="fw-bold">
            Welcome, {user.username}!
          </h2>

          <p className="text-muted">
            {user.role === 'organization'
              ? 'Create challenges and monitor candidate submissions.'
              : user.role === 'candidate'
                ? 'Discover practical challenges and demonstrate your skills.'
                : 'Review candidate work and provide meaningful feedback.'}
          </p>
        </div>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {/* ORGANIZATION: CREATE CHALLENGES */}

        {user.role === 'organization' && (

          <div className="card shadow-sm border-0 mb-5">
            <div className="card-body p-4">

              <h4 className="fw-bold mb-4">
                Create a Practical Challenge
              </h4>

              <form onSubmit={handleCreateChallenge}>

                <div className="mb-3">
                  <label className="form-label">Challenge title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-control"
                    value={challengeForm.title}
                    onChange={handleChallengeChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="3"
                    value={challengeForm.description}
                    onChange={handleChallengeChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Instructions</label>
                  <textarea
                    name="instructions"
                    className="form-control"
                    rows="3"
                    value={challengeForm.instructions}
                    onChange={handleChallengeChange}
                    required
                  />
                </div>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Required skills</label>
                    <input
                      type="text"
                      name="required_skills"
                      className="form-control"
                      value={challengeForm.required_skills}
                      onChange={handleChallengeChange}
                      placeholder="HTML, CSS, JavaScript"
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Difficulty</label>
                    <select
                      name="difficulty"
                      className="form-select"
                      value={challengeForm.difficulty}
                      onChange={handleChallengeChange}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                </div>

                <div className="mb-4">
                  <label className="form-label">Deadline</label>
                  <input
                    type="date"
                    name="deadline"
                    className="form-control"
                    value={challengeForm.deadline}
                    onChange={handleChallengeChange}
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Create Challenge
                </button>

              </form>

              <div className="alert alert-info mt-4 mb-0">
                Challenges are saved as drafts until publication is approved.
              </div>

            </div>
          </div>

        )}

        {/* ORGANIZATION: M-PESA PAYMENT */}

{user.role === 'organization' && pendingChallenge && (

  <div className="card shadow-sm border-0 mb-5">
    <div className="card-body p-4">

      <h4 className="fw-bold mb-3">
        Publish Your Challenge
      </h4>

      <p className="text-muted">
        Challenge: <strong>{pendingChallenge.title}</strong>
      </p>

      <div className="alert alert-info">
        A publication fee of <strong>KSh 10</strong> is required.
        Enter your M-Pesa number to receive a payment prompt.
      </div>

      {(!paymentId || paymentStatus === 'failed') && (

        <form onSubmit={handleInitiatePayment}>

          <div className="mb-3">
            <label className="form-label">
              M-Pesa Phone Number
            </label>

            <input
              type="tel"
              className="form-control"
              placeholder="0712345678"
              value={paymentPhone}
              onChange={(e) => setPaymentPhone(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-success"
            disabled={paymentLoading}
          >
            {paymentLoading
              ? 'Processing...'
              : 'Pay KSh 10 with M-Pesa'}
          </button>

        </form>

      )}

      {paymentId && (

        <div className="mt-3">

          <p>
            **Payment status:** {' '}
            <span className={`badge ${
              paymentStatus === 'success'
                ? 'bg-success'
                : paymentStatus === 'failed'
                  ? 'bg-danger'
                  : 'bg-warning text-dark'
            }`}>
              {paymentStatus}
            </span>
          </p>

          {paymentStatus !== 'success' && (

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={handleCheckPaymentStatus}
              disabled={paymentLoading}
            >
              {paymentLoading
                ? 'Checking...'
                : 'Check Payment Status'}
            </button>

          )}

        </div>

      )}

    </div>
  </div>

)}

        {/* CHALLENGE LIST */}

        <section className="mb-5">

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0">
              {user.role === 'organization'
                ? 'My Challenges'
                : 'Available Challenges'}
            </h4>

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={loadData}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading information...</p>
          ) : challenges.length === 0 ? (
            <div className="card border-0 shadow-sm p-4 text-center">
              No challenges available yet.
            </div>
          ) : (

            <div className="row">

              {challenges.map((challenge) => (

                <div className="col-md-6 col-lg-4 mb-4" key={challenge.id}>

                  <div className="card challenge-card border-0 shadow-sm h-100">

                    <div className="card-body p-4">

                      <div className="d-flex justify-content-between mb-3">

                        <span className="badge bg-primary-subtle text-primary">
                          {challenge.difficulty}
                        </span>

                        <span className={`badge ${
                          challenge.status === 'published'
                            ? 'bg-success'
                            : 'bg-secondary'
                        }`}>
                          {challenge.status}
                        </span>

                      </div>

                      <h5 className="fw-bold">{challenge.title}</h5>

                      <p className="text-muted">
                        {challenge.description}
                      </p>

                      <p className="small">
                        <strong>Skills:</strong> {challenge.required_skills}
                      </p>

                      <p className="small">
                        <strong>Organization:</strong> {challenge.organization}
                      </p>

                      <p className="small">
                        <strong>Deadline:</strong>{' '}
                        {challenge.deadline || 'Not specified'}
                      </p>

                      {user.role === 'candidate' && (
                        <button
                          className="btn btn-primary btn-sm w-100 mt-2"
                          onClick={() => setSelectedChallenge(challenge)}
                        >
                          Submit Work
                        </button>
                      )}

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>


{/* CANDIDATE: SKILLS PORTFOLIO */}

{user.role === 'candidate' && (

  <section className="mb-5">

    <div className="mb-4">
      <h4 className="fw-bold">My Skills Portfolio</h4>
      <p className="text-muted">
        Your completed challenges, assessment results and reviewer feedback.
      </p>
    </div>

    <div className="row mb-4">

      <div className="col-md-6 mb-3">
        <div className="card border-0 shadow-sm p-4">
          <p className="text-muted mb-1">Completed Assessments</p>
          <h2 className="fw-bold text-primary">
            {reviewedSubmissions.length}
          </h2>
        </div>
      </div>

      <div className="col-md-6 mb-3">
        <div className="card border-0 shadow-sm p-4">
          <p className="text-muted mb-1">Average Assessment Score</p>
          <h2 className="fw-bold text-success">
            {averageScore}%
          </h2>
        </div>
      </div>

    </div>

    <h5 className="fw-bold mb-3">Completed Challenges</h5>

    {reviewedSubmissions.length === 0 ? (

      <div className="card border-0 shadow-sm p-4 text-center">
        <h6>No completed assessments yet</h6>
        <p className="text-muted mb-0">
          Submit a challenge and wait for a reviewer to assess your work.
          Your completed assessments will appear here.
        </p>
      </div>

    ) : (

      <div className="row">

        {reviewedSubmissions.map((submission) => (

          <div
            className="col-md-6 mb-4"
            key={submission.id}
          >

            <div className="card portfolio-card border-0 shadow-sm h-100">

              <div className="card-body p-4">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <span className="badge bg-success">
                    Completed
                  </span>

                  <span className="badge bg-primary">
                    Score: {submission.score}%
                  </span>

                </div>

                <h5 className="fw-bold">
                  {submission.challenge_title}
                </h5>

                <p className="text-muted small">
                  Submitted: {new Date(
                    submission.submitted_at
                  ).toLocaleDateString()}
                </p>

                <p>
                  <strong>Your explanation:</strong>
                </p>

                <p className="text-muted">
                  {submission.explanation}
                </p>

                <a
                  href={submission.project_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-primary btn-sm mb-3"
                >
                  View My Project
                </a>

                <div className="alert alert-light border mb-0">

                  <h6 className="fw-bold">
                    Reviewer Feedback
                  </h6>

                  <p className="mb-0 text-muted">
                    {submission.feedback || 'No feedback provided.'}
                  </p>

                </div>

              </div>

            </div>

          </div>

        ))}

      </div>

    )}

    <h5 className="fw-bold mt-3 mb-3">
      Pending Assessments
    </h5>

    {submissions.filter(
      (submission) => submission.status === 'pending'
    ).length === 0 ? (

      <p className="text-muted">
        You have no pending assessments.
      </p>

    ) : (

      <div className="list-group">

        {submissions
          .filter((submission) => submission.status === 'pending')
          .map((submission) => (

            <div
              className="list-group-item p-3"
              key={submission.id}
            >

              <strong>{submission.challenge_title}</strong>

              <span className="badge bg-warning text-dark float-end">
                Awaiting Review
              </span>

            </div>

          ))}

      </div>

    )}

  </section>

)}


        {/* CANDIDATE: SUBMISSION FORM */}

        {user.role === 'candidate' && selectedChallenge && (

          <div className="card border-0 shadow-sm mb-5">
            <div className="card-body p-4">

              <h4 className="fw-bold mb-2">
                Submit Your Work
              </h4>

              <p className="text-muted">
                Challenge: {selectedChallenge.title}
              </p>

              <form onSubmit={handleSubmitWork}>

                <div className="mb-3">
                  <label className="form-label">Project URL</label>

                  <input
                    type="url"
                    name="project_url"
                    className="form-control"
                    placeholder="https://github.com/username/project"
                    value={submissionForm.project_url}
                    onChange={handleSubmissionChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Explain your work</label>

                  <textarea
                    name="explanation"
                    className="form-control"
                    rows="5"
                    placeholder="Describe what you built, the skills you used and how you approached the challenge."
                    value={submissionForm.explanation}
                    onChange={handleSubmissionChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary me-2">
                  Submit Challenge
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedChallenge(null)}
                >
                  Cancel
                </button>

              </form>

            </div>
          </div>

        )}

        {/* REVIEWER: SUBMISSION ASSESSMENT */}

        {user.role === 'reviewer' && (

          <section className="mb-5">

            <h4 className="fw-bold mb-3">
              Candidate Submissions
            </h4>

            {submissions.length === 0 ? (
              <div className="card border-0 shadow-sm p-4 text-center">
                No candidate submissions have been received yet.
              </div>
            ) : (

              <div className="table-responsive bg-white rounded shadow-sm">

                <table className="table table-hover align-middle mb-0">

                  <thead className="table-light">
                    <tr>
                      <th>Candidate</th>
                      <th>Challenge</th>
                      <th>Submitted Work</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {submissions.map((submission) => (

                      <tr key={submission.id}>

                        <td>{submission.candidate_name}</td>

                        <td>{submission.challenge_title}</td>

                        <td>
                          <a
                            href={submission.project_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Project
                          </a>
                        </td>

                        <td>
                          <span className={`badge ${
                            submission.status === 'reviewed'
                              ? 'bg-success'
                              : 'bg-warning text-dark'
                          }`}>
                            {submission.status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => openReview(submission)}
                          >
                            {submission.status === 'reviewed'
                              ? 'Edit Assessment'
                              : 'Assess Work'}
                          </button>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}

        {/* REVIEWER: ASSESSMENT FORM */}

        {user.role === 'reviewer' && selectedSubmission && (

          <div className="card border-0 shadow-sm mb-5">
            <div className="card-body p-4">

              <h4 className="fw-bold">Assess Candidate Work</h4>

              <p className="text-muted">
                Candidate: {selectedSubmission.candidate_name}
              </p>

              <p>
                <strong>Challenge:</strong>{' '}
                {selectedSubmission.challenge_title}
              </p>

              <p>
                <strong>Candidate explanation:</strong>
              </p>

              <p className="text-muted">
                {selectedSubmission.explanation}
              </p>

              <p>
                <a
                  href={selectedSubmission.project_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Submitted Project
                </a>
              </p>

              <form onSubmit={handleReviewSubmit}>

                <div className="mb-3">
                  <label className="form-label">Assessment score (0–100)</label>

                  <input
                    type="number"
                    name="score"
                    className="form-control"
                    min="0"
                    max="100"
                    step="0.01"
                    value={reviewForm.score}
                    onChange={handleReviewChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Feedback</label>

                  <textarea
                    name="feedback"
                    className="form-control"
                    rows="5"
                    placeholder="Explain what the candidate did well and what they can improve."
                    value={reviewForm.feedback}
                    onChange={handleReviewChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary me-2">
                  Save Assessment
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedSubmission(null)}
                >
                  Cancel
                </button>

              </form>

            </div>
          </div>

        )}

        {/* ORGANIZATION: VIEW SUBMISSIONS */}

        {user.role === 'organization' && (

          <section className="mb-5">

            <h4 className="fw-bold mb-3">
              Candidate Submissions
            </h4>

            {submissions.length === 0 ? (
              <div className="card border-0 shadow-sm p-4 text-center">
                No submissions have been received yet.
              </div>
            ) : (

              <div className="table-responsive bg-white rounded shadow-sm">

                <table className="table table-hover align-middle mb-0">

                  <thead className="table-light">
                    <tr>
                      <th>Candidate</th>
                      <th>Challenge</th>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Score</th>
                    </tr>
                  </thead>

                  <tbody>

                    {submissions.map((submission) => (

                      <tr key={submission.id}>
                        <td>{submission.candidate_name}</td>
                        <td>{submission.challenge_title}</td>

                        <td>
                          <a
                            href={submission.project_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Project
                          </a>
                        </td>

                        <td>{submission.status}</td>

                        <td>{submission.score ?? 'Pending'}</td>
                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}

      </main>

    </div>
  )
}

export default Dashboard
