import './index.css'
import {Component} from 'react'
import Cookies from 'js-cookie'
import {HiExternalLink} from 'react-icons/hi'
import Loader from 'react-loader-spinner'
import {ImStarFull, ImLocation, ImBriefcase} from 'react-icons/im'
import Header from '../Header'

const apiConstants = {
  initial: 'INITIAL',
  inProgress: 'INPROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class JobInfo extends Component {
  state = {
    jobDetailsData: {},
    similarJobsData: [],
    jobDetailStatus: apiConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({jobDetailStatus: apiConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {id} = match.params

    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const details = data.job_details

      const updatedJobDetails = {
        id: details.id,
        companyLogo: details.company_logo_url,
        title: details.title,
        location: details.location,
        rating: details.rating,
        jobDescription: details.job_description,
        employmentType: details.employment_type,
        lpa: details.package_per_annum,
        website: details.company_website_url,
        skills: details.skills.map(each => ({
          imageUrl: each.image_url,
          name: each.name,
        })),
        lifeDescription: details.life_at_company.description,
        lifeImage: details.life_at_company.image_url,
      }

      const updatedSimilarJobs = data.similar_jobs.map(each => ({
        id: each.id,
        companyLogo: each.company_logo_url,
        title: each.title,
        rating: each.rating,
        location: each.location,
        employmentType: each.employment_type,
        jobDescription: each.job_description,
      }))

      this.setState({
        jobDetailsData: updatedJobDetails,
        similarJobsData: updatedSimilarJobs,
        jobDetailStatus: apiConstants.success,
      })
    } else {
      this.setState({jobDetailStatus: apiConstants.failure})
    }
  }

  renderJobInfo = () => {
    const {jobDetailsData} = this.state

    if (!jobDetailsData.skills) {
      return null
    }

    const {
      companyLogo,
      title,
      rating,
      location,
      employmentType,
      lpa,
      website,
      jobDescription,
      skills,
      lifeDescription,
      lifeImage,
    } = jobDetailsData

    return (
      <div className="job-card">
        <div className="logo-title">
          <img
            src={companyLogo}
            alt="job details company logo"
            className="company-logo"
          />
          <div>
            <h1>{title}</h1>
            <div className="star">
              <ImStarFull />
              <p>{rating}</p>
            </div>
          </div>
        </div>

        <div className="location-lpa">
          <ImLocation />
          <p>{location}</p>
          <ImBriefcase />
          <p>{employmentType}</p>
          <p>{lpa}</p>
        </div>

        <hr />

        <div className="des-url">
          <h1>Description</h1>
          <a href={website} target="_blank" rel="noreferrer ">
            Visit
            <HiExternalLink />
          </a>
        </div>

        <p>{jobDescription}</p>

        <h1>Skills</h1>
        <ul className="skills-cont">
          {skills.map(each => (
            <li key={each.name}>
              <img src={each.imageUrl} alt={each.name} />
              <p>{each.name}</p>
            </li>
          ))}
        </ul>

        <h1>Life at Company</h1>
        <div className="life-img">
          <p>{lifeDescription}</p>
          <img src={lifeImage} alt="life at company" />
        </div>
      </div>
    )
  }

  renderSimilarJobs = () => {
    const {similarJobsData} = this.state

    return (
      <ul className="similar-jobs-list">
        {similarJobsData.map(each => (
          <li key={each.id}>
            <div className="logo-title">
              <img
                src={each.companyLogo}
                alt="similar job company logo"
                className="company-logo"
              />
              <div>
                <h1>{each.title}</h1>
                <div className="star">
                  <ImStarFull />
                  <p>{each.rating}</p>
                </div>
              </div>
            </div>

            <h1>Description</h1>
            <p>{each.jobDescription}</p>

            <div className="location-lpa">
              <ImLocation />
              <p>{each.location}</p>
              <ImBriefcase />
              <p>{each.employmentType}</p>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#6366f1" height="50" width="50" />
    </div>
  )

  renderFailureView = () => (
    <div>
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderJobDetailsSection = () => {
    const {jobDetailStatus} = this.state

    switch (jobDetailStatus) {
      case apiConstants.inProgress:
        return this.renderLoader()
      case apiConstants.success:
        return this.renderJobInfo()
      case apiConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    return (
      <div>
        <Header />
        <div className="jobDetail-bg">
          <div className="job-details">{this.renderJobDetailsSection()}</div>

          <div className="similar-jobs-cont">
            <h1>Similar Jobs</h1>
            {this.renderSimilarJobs()}
          </div>
        </div>
      </div>
    )
  }
}

export default JobInfo
