import {Component} from 'react'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'
import Cookies from 'js-cookie'
import Header from '../Header'
import JobList from '../JobList'
import './index.css'

const apiConstants = {
  initial: 'INITIAL',
  inProgress: 'INPROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Jobs extends Component {
  state = {
    profileData: {},
    jobsData: [],
    apiStatus: apiConstants.initial,
    jobStatus: apiConstants.initial,
    filterEmploymentTypes: [],
    filterSalary: '',
    searchInput: '',
  }

  employmentTypesList = [
    {label: 'Full Time', employmentTypeId: 'FULLTIME'},
    {label: 'Part Time', employmentTypeId: 'PARTTIME'},
    {label: 'Freelance', employmentTypeId: 'FREELANCE'},
    {label: 'Internship', employmentTypeId: 'INTERNSHIP'},
  ]

  salaryRangesList = [
    {salaryRangeId: '1000000', label: '10 LPA and above'},
    {salaryRangeId: '2000000', label: '20 LPA and above'},
    {salaryRangeId: '3000000', label: '30 LPA and above'},
    {salaryRangeId: '4000000', label: '40 LPA and above'},
  ]

  componentDidMount() {
    this.getProfileData()
    this.getJobsData()
  }

  getJobsData = async () => {
    this.setState({jobStatus: apiConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')
    const {filterEmploymentTypes, filterSalary, searchInput} = this.state
    const employmentType = filterEmploymentTypes.join(',')
    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentType}&minimum_package=${filterSalary}&search=${searchInput}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    const jobsResponse = await fetch(url, options)

    if (jobsResponse.ok) {
      const jobsData = await jobsResponse.json()
      const updatedJobsData = jobsData.jobs.map(eachJob => ({
        id: eachJob.id,
        companyLogo: eachJob.company_logo_url,
        title: eachJob.title,
        location: eachJob.location,
        rating: eachJob.rating,
        jobDescription: eachJob.job_description,
        employmentType: eachJob.employment_type,
        lpa: eachJob.package_per_annum,
      }))

      this.setState({
        jobsData: updatedJobsData,
        jobStatus: apiConstants.success,
      })
    } else {
      this.setState({jobStatus: apiConstants.failure})
    }
  }

  getProfileData = async () => {
    this.setState({apiStatus: apiConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const updatedData = {
        name: data.profile_details.name,
        profileImage: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }
      this.setState({profileData: updatedData, apiStatus: apiConstants.success})
    } else {
      this.setState({apiStatus: apiConstants.failure})
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#6366f1" height="50" width="50" />
    </div>
  )

  renderProfileDetails = () => {
    const {profileData} = this.state
    const {name, profileImage, shortBio} = profileData
    return (
      <div className="p-card">
        <img src={profileImage} alt="profile" className="profile-pic" />
        <h1 className="user">{name}</h1>
        <p className="bio">{shortBio}</p>
      </div>
    )
  }

  renderProfileSection = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiConstants.success:
        return this.renderProfileDetails()
      case apiConstants.inProgress:
        return this.renderLoader()
      case apiConstants.failure:
        return this.renderProfileFailure()
      default:
        return null
    }
  }

  renderProfileFailure = () => (
    <div>
      <button
        type="button"
        data-testid="button"
        className="profile-retry"
        onClick={this.getProfileData}
      >
        Retry
      </button>
    </div>
  )

  renderEmploymentTypeFilters = each => (
    <li className="emp-item" key={each.employmentTypeId}>
      <input
        type="checkbox"
        className="box"
        id={each.employmentTypeId}
        onChange={this.onChangeEmpType}
      />
      <label htmlFor={each.employmentTypeId}>{each.label}</label>
    </li>
  )

  renderSalaryFilters = each => (
    <li className="sal-item" key={each.salaryRangeId}>
      <input
        type="radio"
        className="radio"
        name="salary"
        onChange={this.onChangeSalary}
        id={each.salaryRangeId}
      />
      <label htmlFor={each.salaryRangeId}>{each.label}</label>
    </li>
  )

  renderJobsList = () => {
    const {jobsData} = this.state
    return (
      <ul className="jobs-list">
        {jobsData.length > 0
          ? jobsData.map(each => <JobList key={each.id} jobInfo={each} />)
          : this.renderNoJobs()}
      </ul>
    )
  }

  renderNoJobs = () => (
    <div className="no-jobs">
      <img
        src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
        alt="no jobs"
      />
      <h1 className="text-nojobs">No Jobs Found</h1>
      <p>We could not find any jobs. Try other filters</p>
    </div>
  )

  renderJobsFailure = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobsData}>
        Retry
      </button>
    </div>
  )

  renderJobsSection = () => {
    const {jobStatus} = this.state
    switch (jobStatus) {
      case apiConstants.success:
        return this.renderJobsList()
      case apiConstants.inProgress:
        return this.renderLoader()
      case apiConstants.failure:
        return this.renderJobsFailure()
      default:
        return null
    }
  }

  onChangeEmpType = event => {
    const {filterEmploymentTypes} = this.state
    const {id, checked} = event.target

    let updatedList

    if (checked) {
      updatedList = [...filterEmploymentTypes, id]
    } else {
      updatedList = filterEmploymentTypes.filter(each => each !== id)
    }

    this.setState({filterEmploymentTypes: updatedList}, this.getJobsData)
  }

  onChangeSalary = event => {
    this.setState({filterSalary: event.target.id}, this.getJobsData)
  }

  changeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onEnterKey = event => {
    if (event.key === 'Enter') {
      this.getJobsData()
    }
  }

  render() {
    const {searchInput} = this.state
    return (
      <div>
        <Header />
        <div className="jobs-bg">
          <div className="profile-filters">
            <div className="profile-card">{this.renderProfileSection()}</div>
            <hr />
            <ul className="employment-list">
              <h1 className="emp-head">Type of Employment</h1>
              {this.employmentTypesList.map(each =>
                this.renderEmploymentTypeFilters(each),
              )}
            </ul>
            <hr />
            <ul className="salary-list">
              <h1 className="sal-head">Salary Range</h1>
              {this.salaryRangesList.map(each =>
                this.renderSalaryFilters(each),
              )}
            </ul>
          </div>

          <div className="jobs">
            <div className="search-input">
              <input
                type="search"
                className="search"
                placeholder="Search"
                value={searchInput}
                onChange={this.changeSearchInput}
                onKeyDown={this.onEnterKey}
              />
              <button
                type="button"
                data-testid="searchButton"
                className="search-button"
                onClick={this.getJobsData}
              >
                <BsSearch className="search-icon" />
              </button>
            </div>

            {this.renderJobsSection()}
          </div>
        </div>
      </div>
    )
  }
}

export default Jobs
